import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phoneNumber: string) => Promise<void>;
  verifyCode: (code: string) => Promise<boolean>;
  verifyAge: () => Promise<boolean>;
  updateProfile: (data: Partial<User>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USER: User = {
  id: '1',
  phoneNumber: '+1234567890',
  photos: [],
  gender: 'male',
  interestedIn: 'women',
  distance: 0,
  activityStatus: 'now',
  lastActive: new Date(),
  isVerified: false,
  isPremium: false,
  blockedUsers: [],
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingPhone, setPendingPhone] = useState<string>('');

  useEffect(() => {
    const stored = localStorage.getItem('nowx_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setIsLoading(false);
  }, []);

  const login = async (phoneNumber: string) => {
    setPendingPhone(phoneNumber);
    // Simulate SMS sending
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const verifyCode = async (code: string): Promise<boolean> => {
    // Placeholder: accept any 6-digit code
    if (code.length === 6) {
      return true;
    }
    return false;
  };

  const verifyAge = async (): Promise<boolean> => {
    // Placeholder: always return true for now
    const newUser = { ...MOCK_USER, phoneNumber: pendingPhone, isVerified: true };
    setUser(newUser);
    localStorage.setItem('nowx_user', JSON.stringify(newUser));
    return true;
  };

  const updateProfile = (data: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      localStorage.setItem('nowx_user', JSON.stringify(updated));
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('nowx_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user?.isVerified,
        isLoading,
        login,
        verifyCode,
        verifyAge,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
