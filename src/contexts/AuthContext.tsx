import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types';

const FREE_DAILY_CHAT_LIMIT = 3;

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phoneNumber: string) => Promise<void>;
  verifyCode: (code: string) => Promise<boolean>;
  verifyAge: () => Promise<boolean>;
  updateProfile: (data: Partial<User>) => void;
  logout: () => void;
  blockUser: (userId: string) => void;
  canSendChatRequest: () => boolean;
  incrementChatRequests: () => void;
  getRemainingChatRequests: () => number;
  activateBoost: () => boolean;
  isUserBoosted: () => boolean;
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
  dailyChatRequests: 0,
  lastChatRequestReset: new Date(),
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingPhone, setPendingPhone] = useState<string>('');

  useEffect(() => {
    const stored = localStorage.getItem('nowx_user');
    if (stored) {
      const parsedUser = JSON.parse(stored);
      // Check if we need to reset daily chat requests
      const lastReset = new Date(parsedUser.lastChatRequestReset);
      const now = new Date();
      if (now.toDateString() !== lastReset.toDateString()) {
        parsedUser.dailyChatRequests = 0;
        parsedUser.lastChatRequestReset = now;
        localStorage.setItem('nowx_user', JSON.stringify(parsedUser));
      }
      setUser(parsedUser);
    }
    setIsLoading(false);
  }, []);

  const login = async (phoneNumber: string) => {
    setPendingPhone(phoneNumber);
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const verifyCode = async (code: string): Promise<boolean> => {
    if (code.length === 6) {
      return true;
    }
    return false;
  };

  const verifyAge = async (): Promise<boolean> => {
    const newUser = { 
      ...MOCK_USER, 
      phoneNumber: pendingPhone, 
      isVerified: true,
      dailyChatRequests: 0,
      lastChatRequestReset: new Date(),
    };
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

  const blockUser = (userId: string) => {
    if (user) {
      const updated = { 
        ...user, 
        blockedUsers: [...user.blockedUsers, userId] 
      };
      setUser(updated);
      localStorage.setItem('nowx_user', JSON.stringify(updated));
    }
  };

  const canSendChatRequest = (): boolean => {
    if (!user) return false;
    if (user.isPremium) return true;
    return user.dailyChatRequests < FREE_DAILY_CHAT_LIMIT;
  };

  const incrementChatRequests = () => {
    if (user && !user.isPremium) {
      const updated = { 
        ...user, 
        dailyChatRequests: user.dailyChatRequests + 1 
      };
      setUser(updated);
      localStorage.setItem('nowx_user', JSON.stringify(updated));
    }
  };

  const getRemainingChatRequests = (): number => {
    if (!user) return 0;
    if (user.isPremium) return Infinity;
    return Math.max(0, FREE_DAILY_CHAT_LIMIT - user.dailyChatRequests);
  };

  const activateBoost = (): boolean => {
    if (user) {
      const boostExpiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      const updated = { 
        ...user, 
        isBoosted: true,
        boostExpiresAt 
      };
      setUser(updated);
      localStorage.setItem('nowx_user', JSON.stringify(updated));
      return true;
    }
    return false;
  };

  const isUserBoosted = (): boolean => {
    if (!user || !user.isBoosted || !user.boostExpiresAt) return false;
    return new Date(user.boostExpiresAt) > new Date();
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
        blockUser,
        canSendChatRequest,
        incrementChatRequests,
        getRemainingChatRequests,
        activateBoost,
        isUserBoosted,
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
