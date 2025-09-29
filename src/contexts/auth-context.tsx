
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
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';


export type UserRole = 'admin' | 'farmer' | 'buyer';
export type UserStatus = 'Active' | 'Verified' | 'Pending' | 'Rejected' | 'Inactive' | 'On Hold';
export type BuyerType = 'individual' | 'institutional';

export interface Address {
    recipientName: string;
    contactPhone: string;
    address: string;
}

// This will be our app's user object, which can be extended with more fields
export interface User {
  id: string;
  email: string;
  role: UserRole;
  name?: string;
  digitalId?: string;
  status?: UserStatus;
  reason?: string;
  primaryAddress?: Address;
  additionalAddresses?: Address[];
  buyerType?: BuyerType;
  trustScore?: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (name: string, email: string, pass: string, role: UserRole, buyerType?: BuyerType) => Promise<void>;
  logout: () => void;
  updateUserStatus: (userId: string, status: UserStatus, reason?: string) => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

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
        router.push('/login');
      }
    });

    return () => unsubscribeAuth();
  }, [router]);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };
  
  const signup = async (name: string, email: string, pass: string, role: UserRole, buyerType?: BuyerType) => {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const fbUser = userCredential.user;
      
      const digitalId = `${role.slice(0,1).toUpperCase()}-${fbUser.uid.slice(0,6).toUpperCase()}`;

      const newUser: Omit<User, 'id'> = {
          email: fbUser.email!,
          name,
          role,
          status: role === 'farmer' ? 'Pending' : 'Active',
          digitalId,
          trustScore: role === 'farmer' ? 20 : undefined, // Start with base score
          ...(role === 'buyer' && { buyerType: buyerType || 'individual' })
      }
      await setDoc(doc(db, "users", fbUser.uid), newUser);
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
  
  const updateUserProfile = async (data: Partial<User>) => {
    if (user) {
        const userDocRef = doc(db, 'users', user.id);
        await updateDoc(userDocRef, data);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateUserStatus, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
