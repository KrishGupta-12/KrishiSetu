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

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
}

// Demo users - in a real app, this would be a database call
const demoUsers: Record<string, User> = {
  'farmer@krishisetu.com': {
    id: 'farmer-1',
    email: 'farmer@krishisetu.com',
    role: 'farmer',
    name: 'Ramesh Kumar',
  },
  'buyer@krishisetu.com': {
    id: 'buyer-1',
    email: 'buyer@krishisetu.com',
    role: 'buyer',
    name: 'Priya Sharma',
  },
  'admin@krishisetu.com': {
    id: 'admin-1',
    email: 'admin@krishisetu.com',
    role: 'admin',
    name: 'Admin User',
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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

  const login = async (email: string, pass: string) => {
    // This is a mock login. In a real app, you'd validate credentials against a server.
    const foundUser = demoUsers[email.toLowerCase()];
    if (foundUser) {
      sessionStorage.setItem('krishisetu-user', JSON.stringify(foundUser));
      setUser(foundUser);
    } else {
      throw new Error('Invalid email or password.');
    }
  };

  const logout = () => {
    sessionStorage.removeItem('krishisetu-user');
    sessionStorage.removeItem('crop-doctor-history');
    setUser(null);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
