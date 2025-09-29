
'use client';

import {
  useState,
  useEffect,
  createContext,
  ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, setDoc, onSnapshot, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

export type UserRole = 'admin' | 'farmer' | 'buyer';
export type UserStatus = 'Active' | 'Verified' | 'Pending' | 'Rejected' | 'Inactive' | 'On Hold';
export type BuyerType = 'individual' | 'institutional';

export interface Address {
    recipientName: string;
    contactPhone: string;
    address: string;
}

export interface User {
  id: string; // Firebase Auth UID
  email: string;
  name: string;
  role: UserRole;
  digitalId: string;
  createdAt: Timestamp;
  status?: UserStatus;
  reason?: string; // Reason for rejection/hold
  // Buyer specific
  buyerType?: BuyerType;
  primaryAddress?: Address;
  additionalAddresses?: Address[];
  // Farmer specific
  phone?: string;
  state?: string;
  city?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (name: string, email: string, pass: string, role: UserRole, phone: string, city: string, state: string, buyerType?: BuyerType) => Promise<void>;
  logout: () => void;
  updateUserStatus: (userId: string, status: UserStatus, reason?: string) => Promise<void>;
  updateUserProfile: (userId: string, data: Partial<User>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const unsubscribeSnapshot = onSnapshot(userDocRef, (doc) => {
            if (doc.exists()) {
                setUser({ id: doc.id, ...doc.data() } as User);
            }
            setLoading(false);
        });
        return () => unsubscribeSnapshot();
      } else {
        setUser(null);
        setLoading(false);
        if (typeof window !== 'undefined') {
          // On logout, redirect to the landing page instead of login
          router.push('/');
        }
      }
    });

    return () => unsubscribeAuth();
  }, [router]);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };
  
  const signup = async (name: string, email: string, pass: string, role: UserRole, phone: string, city: string, state: string, buyerType?: BuyerType) => {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const fbUser = userCredential.user;
      
      const year = new Date().getFullYear();
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const rolePrefix = role === 'farmer' ? 'F' : 'B';
      const digitalId = `KRISHI-${rolePrefix}-${year}-${randomNum}`;

      const newUser: Omit<User, 'id' | 'createdAt'> = {
          email: fbUser.email!,
          name,
          role,
          digitalId,
          phone,
          city,
          state,
          status: role === 'farmer' ? 'Pending' : 'Active',
          ...(role === 'buyer' && { buyerType: buyerType || 'individual' })
      }
      await setDoc(doc(db, "users", fbUser.uid), {
        ...newUser,
        createdAt: serverTimestamp(),
      });

      if (role === 'farmer') {
          await setDoc(doc(db, "farmers", digitalId), {
              name: name,
              contact: phone,
              city: city,
              state: state,
          });
      }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateUserStatus = async (userId: string, status: UserStatus, reason?: string) => {
    const userDocRef = doc(db, 'users', userId);
    const updateData: any = { status };
    if (reason) {
        updateData.reason = reason;
    }
    await updateDoc(userDocRef, updateData);
  };
  
  const updateUserProfile = async (userId: string, data: Partial<User>) => {
    const userDocRef = doc(db, 'users', userId);
    await updateDoc(userDocRef, data);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateUserStatus, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
