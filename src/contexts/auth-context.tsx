
'use client';

import {
  useState,
  useEffect,
  createContext,
  ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { app } from '@/lib/firebase';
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
  updateUserStatus: (status: UserStatus, reason?: string) => void;
  updateUserProfile: (data: Partial<User>) => void;
}

// In a real app, you would fetch this user profile from a database like Firestore
const userProfiles: Record<string, Omit<User, 'id' | 'email'>> = {
  'farmer@krishisetu.com': { role: 'farmer', name: 'Ramesh Kumar', status: 'Verified' },
  'farmer2@example.com': { role: 'farmer', name: 'Sita Devi', status: 'Pending' },
  'farmer3@example.com': { role: 'farmer', name: 'Gopal Verma', status: 'Rejected', reason: "ID photo was unclear." },
  'buyer@krishisetu.com': { role: 'buyer', name: 'Priya Sharma', status: 'Active', digitalId: `BUY-2024-0001`, buyerType: 'institutional', primaryAddress: { recipientName: 'Priya Sharma (Self)', contactPhone: '9876543210', address: '123, Main Bazaar, Pune, Maharashtra - 411001'}, additionalAddresses: [{ recipientName: 'Warehouse Manager', contactPhone: '9876543211', address: '456, Corporate Plaza, MG Road, Pune, Maharashtra - 411002'}] },
  'admin@krishisetu.com': { role: 'admin', name: 'Admin User', status: 'Active' },
};


export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();
  const auth = getAuth(app);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // In a real app, you'd fetch the user's profile from your database (e.g., Firestore) here
        const profile = userProfiles[firebaseUser.email || ''] || { role: 'farmer', name: firebaseUser.displayName || 'New User' };
        const appUser: User = {
          id: firebaseUser.uid,
          email: firebaseUser.email!,
          ...profile
        };
        setUser(appUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
    // onAuthStateChanged will handle setting the user
  };
  
  const signup = async (name: string, email: string, pass: string, role: UserRole, buyerType?: BuyerType) => {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      // In a real app, you would now create a user document in your database (e.g., Firestore)
      // with the role, name, and other details.
      console.log("New user signed up:", userCredential.user.uid, { name, role, buyerType });
      // For this demo, we'll add them to our mock profiles.
      userProfiles[email] = { name, role, buyerType, status: role === 'farmer' ? 'Pending' : 'Active' };
  };

  const logout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const updateUserStatus = (status: UserStatus, reason?: string) => {
    if (user) {
      const updatedUser: User = { ...user, status, reason: reason || user.reason };
      if (status === 'Verified' || status === 'Pending') {
        delete updatedUser.reason;
      }
      userProfiles[user.email] = updatedUser; // Update mock DB
      setUser(updatedUser);
    }
  };
  
  const updateUserProfile = (data: Partial<User>) => {
    if (user) {
        const updatedUser = {...user, ...data};
        userProfiles[user.email] = updatedUser; // Update mock DB
        setUser(updatedUser);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateUserStatus, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
