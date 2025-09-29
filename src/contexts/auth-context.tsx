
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
import { doc, setDoc, getDoc, updateDoc, onSnapshot } from 'firebase/firestore';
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
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (name: string, email: string, pass: string, role: UserRole, buyerType?: BuyerType) => Promise<void>;
  logout: () => void;
  updateUserStatus: (userId: string, status: UserStatus, reason?: string) => Promise<void>;
  updateUserProfile: (data: Partial<User>) => void;
}

// Initial user roles for demo purposes. In a real app, you might have a more robust role management system.
const userRoles: Record<string, UserRole> = {
  'farmer@krishisetu.com': 'farmer',
  'buyer@krishisetu.com': 'buyer',
  'admin@krishisetu.com': 'admin',
};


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
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };
  
  const signup = async (name: string, email: string, pass: string, role: UserRole, buyerType?: BuyerType) => {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const user = userCredential.user;
      const newUser: Omit<User, 'id'> = {
          email: user.email!,
          name,
          role,
          status: role === 'farmer' ? 'Pending' : 'Active',
          ...(role === 'buyer' && { buyerType: buyerType || 'individual' })
      }
      await setDoc(doc(db, "users", user.uid), newUser);
  };

  const logout = async () => {
    await signOut(auth);
    router.push('/login');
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
