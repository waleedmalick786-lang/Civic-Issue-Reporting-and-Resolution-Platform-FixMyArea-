'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole } from '@/types';
import { MOCK_USERS } from '@/mock-data';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  loginAsRole: (role: UserRole) => User | null;
  logout: () => void;
}

const USER_STORAGE_KEY = 'fixmyarea_demo_user_v1';
const ROLE_STORAGE_KEY = 'fixmyarea_demo_role_v1';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Initialize as null so initial SSR and initial Client hydration HTML match 100%
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Restore saved auth from localStorage after initial client mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedUser = localStorage.getItem(USER_STORAGE_KEY);
        const savedRole = localStorage.getItem(ROLE_STORAGE_KEY) as UserRole | null;

        if (savedUser && savedRole) {
          const parsed = JSON.parse(savedUser);
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setCurrentUser(parsed);
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setRole(savedRole);
        }
      } catch {
        // Fallback gracefully
      } finally {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsInitialized(true);
      }
    }
  }, []);

  const loginAsRole = (selectedRole: UserRole): User | null => {
    const foundUser = MOCK_USERS.find((u) => u.role === selectedRole) || {
      id: `user-${selectedRole.toLowerCase()}`,
      name: `${selectedRole} User`,
      email: `${selectedRole.toLowerCase()}@fixmyarea.com`,
      role: selectedRole,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setCurrentUser(foundUser);
    setRole(selectedRole);

    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(foundUser));
      localStorage.setItem(ROLE_STORAGE_KEY, selectedRole);
    }

    return foundUser;
  };

  const logout = () => {
    setCurrentUser(null);
    setRole(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(USER_STORAGE_KEY);
      localStorage.removeItem(ROLE_STORAGE_KEY);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isAuthenticated: !!currentUser,
        isInitialized,
        loginAsRole,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
