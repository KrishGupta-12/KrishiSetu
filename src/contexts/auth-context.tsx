
'use client';

import {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';

export type UserRole = 'admin' | 'farmer' | 'buyer';
export type UserStatus = 'Active' | 'Verified' | 'Pending' | 'Rejected' | 'Inactive' | 'On Hold';
export type BuyerType = 'individual' | 'institutional';

export interface Address {
    recipientName: string;
    contactPhone: string;
    address: string;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name?: string;
  digitalId?: string;
  status?: UserStatus;
  reason?: string; // For rejection or on-hold status
  primaryAddress?: Address;
  additionalAddresses?: Address[];
  buyerType?: BuyerType;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  updateUserStatus: (status: UserStatus, reason?: string) => void;
  updateUserProfile: (data: Partial<User>) => void;
}

// Demo users - in a real app, this would be a database call
const demoUsers: Record<string, User> = {
  'farmer@krishisetu.com': {
    id: 'farmer-1',
    email: 'farmer@krishisetu.com',
    role: 'farmer',
    name: 'Ramesh Kumar',
    status: 'Verified',
  },
   'farmer2@example.com': {
    id: 'farmer-2',
    email: 'farmer2@example.com',
    role: 'farmer',
    name: 'Sita Devi',
    status: 'Pending',
  },
   'farmer3@example.com': {
    id: 'farmer-3',
    email: 'farmer3@example.com',
    role: 'farmer',
    name: 'Gopal Verma',
    status: 'Rejected',
    reason: "ID photo was unclear."
  },
  'buyer@krishisetu.com': {
    id: 'buyer-1',
    email: 'buyer@krishisetu.com',
    role: 'buyer',
    name: 'Priya Sharma',
    status: 'Active',
    digitalId: `BUY-${new Date().getFullYear()}-0001`,
    buyerType: 'institutional',
    primaryAddress: {
        recipientName: 'Priya Sharma (Self)',
        contactPhone: '9876543210',
        address: '123, Main Bazaar, Pune, Maharashtra - 411001',
    },
    additionalAddresses: [
       {
        recipientName: 'Warehouse Manager',
        contactPhone: '9876543211',
        address: '456, Corporate Plaza, MG Road, Pune, Maharashtra - 411002',
       }
    ]
  },
  'admin@krishisetu.com': {
    id: 'admin-1',
    email: 'admin@krishisetu.com',
    role: 'admin',
    name: 'Admin User',
    status: 'Active',
  },
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Simulate checking for a logged-in user in session storage
    const storedUser = sessionStorage.getItem('krishisetu-user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);
  
  const updateUserInStorage = (updatedUser: User) => {
    sessionStorage.setItem('krishisetu-user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  }

  const login = async (email: string, pass: string) => {
    // This is a mock login. In a real app, you'd validate credentials against a server.
    const foundUser = demoUsers[email.toLowerCase()];
    if (foundUser) {
      updateUserInStorage(foundUser);
    } else {
      throw new Error('Invalid email or password.');
    }
  };

  const logout = () => {
    sessionStorage.removeItem('krishisetu-user');
    sessionStorage.removeItem('crop-doctor-history');
    setUser(null);
    router.push('/login');
  };

  const updateUserStatus = (status: UserStatus, reason?: string) => {
    if (user) {
      const updatedUser = { ...user, status, reason: reason || user.reason };
      // If status is changed away from Rejected or On Hold, clear the reason.
      if (status === 'Verified' || status === 'Pending') {
        delete updatedUser.reason;
      }
      updateUserInStorage(updatedUser);
    }
  };
  
  const updateUserProfile = (data: Partial<User>) => {
    if (user) {
        const updatedUser = {...user, ...data};
        updateUserInStorage(updatedUser);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUserStatus, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
