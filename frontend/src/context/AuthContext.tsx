'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole } from '@/types';
import { authService } from '@/services/authService';
import { IS_DEMO_MODE } from '@/services/api';
import { stopSignalRConnection } from '@/services/signalrService';
import { MOCK_USERS } from '@/mock-data';

interface AuthContextType {
  currentUser: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  login: (email: string, password?: string) => Promise<User>;
  registerCitizen: (fullName: string, email: string, password?: string, phone?: string) => Promise<User>;
  updateCurrentUser: (user: User) => void;
  loginAsRole: (role: UserRole) => User | null;
  logout: () => void;
}

const USER_STORAGE_KEY = 'fixmyarea_demo_user_v1';
const ROLE_STORAGE_KEY = 'fixmyarea_demo_role_v1';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Restore authenticated user session on client mount
  useEffect(() => {
    async function restoreSession() {
      if (typeof window !== 'undefined') {
        const jwtToken = localStorage.getItem('fixmyarea_jwt_token');

        if (jwtToken) {
          try {
            const userProfile = await authService.getCurrentUser();
            setCurrentUser(userProfile);
            setRole(userProfile.role);
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userProfile));
            localStorage.setItem(ROLE_STORAGE_KEY, userProfile.role);
          } catch {
            // Token expired or invalid
            localStorage.removeItem('fixmyarea_jwt_token');
            localStorage.removeItem(USER_STORAGE_KEY);
            localStorage.removeItem(ROLE_STORAGE_KEY);
          }
        } else if (IS_DEMO_MODE) {
          // Restore demo user fallback only in explicit demo mode
          try {
            const savedUser = localStorage.getItem(USER_STORAGE_KEY);
            const savedRole = localStorage.getItem(ROLE_STORAGE_KEY) as UserRole | null;
            if (savedUser && savedRole) {
              setCurrentUser(JSON.parse(savedUser));
              setRole(savedRole);
            }
          } catch {
            // Ignore storage errors
          }
        } else {
          localStorage.removeItem(USER_STORAGE_KEY);
          localStorage.removeItem(ROLE_STORAGE_KEY);
        }
      }
      setIsInitialized(true);
    }

    restoreSession();
  }, []);

  const login = async (email: string, password?: string): Promise<User> => {
    const response = await authService.login({ email, password });
    setCurrentUser(response.user);
    setRole(response.user.role);

    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
      localStorage.setItem(ROLE_STORAGE_KEY, response.user.role);
    }

    return response.user;
  };

  const registerCitizen = async (
    fullName: string,
    email: string,
    password?: string,
    phone?: string
  ): Promise<User> => {
    const response = await authService.register({ fullName, email, password, phone });
    setCurrentUser(response.user);
    setRole(response.user.role);

    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
      localStorage.setItem(ROLE_STORAGE_KEY, response.user.role);
    }

    return response.user;
  };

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

  const updateCurrentUser = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    setRole(updatedUser.role);
    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
      localStorage.setItem(ROLE_STORAGE_KEY, updatedUser.role);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setRole(null);
    stopSignalRConnection();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('fixmyarea_jwt_token');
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
        login,
        registerCitizen,
        updateCurrentUser,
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
