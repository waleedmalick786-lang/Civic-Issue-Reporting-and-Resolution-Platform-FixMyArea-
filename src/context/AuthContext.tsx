'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '@/types';
import { MOCK_USERS } from '@/mock-data';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  loginAsRole: (role: UserRole) => User | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Unauthenticated by default so Landing page shows Login / Register buttons
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);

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
    return foundUser;
  };

  const logout = () => {
    setCurrentUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isAuthenticated: !!currentUser,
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
