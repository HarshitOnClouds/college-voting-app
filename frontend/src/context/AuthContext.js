'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useUser, useAuth } from '@clerk/nextjs';
import { useApi } from '../lib/api';

const AuthContext = createContext({
  dbUser: null,
  role: 'student',
  isLoadingDbUser: true,
  refreshDbUser: async () => {},
});

export function AuthProvider({ children }) {
  const { user, isLoaded: isClerkLoaded, isSignedIn } = useUser();
  const api = useApi();
  const [dbUser, setDbUser] = useState(null);
  const [role, setRole] = useState('student');
  const [isLoadingDbUser, setIsLoadingDbUser] = useState(true);

  const syncUserWithBackend = useCallback(async () => {
    if (!isSignedIn || !user) {
      setDbUser(null);
      setRole('student');
      setIsLoadingDbUser(false);
      return;
    }

    try {
      setIsLoadingDbUser(true);
      const email = user.primaryEmailAddress?.emailAddress || '';
      const name = user.fullName || user.firstName || email.split('@')[0] || 'College User';

      const response = await api.post('/api/auth/sync', {
        clerk_id: user.id,
        email,
        name,
      });

      if (response.data && response.data.user) {
        setDbUser(response.data.user);
        setRole(response.data.user.role || 'student');
      }
    } catch (error) {
      console.error('Failed to sync user with MySQL backend:', error);
      // Fallback role if backend is momentarily unreachable
      setRole('student');
    } finally {
      setIsLoadingDbUser(false);
    }
  }, [isSignedIn, user, api]);

  useEffect(() => {
    if (isClerkLoaded) {
      syncUserWithBackend();
    }
  }, [isClerkLoaded, syncUserWithBackend]);

  const email = (user?.primaryEmailAddress?.emailAddress || dbUser?.email || '').toLowerCase().trim();
  const isAcademicEmail = email.endsWith('.ac.in') || email.endsWith('.edu');

  return (
    <AuthContext.Provider
      value={{
        dbUser,
        role,
        isLoadingDbUser,
        email,
        isAcademicEmail,
        refreshDbUser: syncUserWithBackend,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}
