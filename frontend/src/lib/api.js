'use client';

import axios from 'axios';
import { useAuth } from '@clerk/nextjs';
import { useMemo } from 'react';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Unauthenticated base API client
export const baseApi = axios.create({
  baseURL,
});

// Hook for authenticated API requests
export function useApi() {
  const { getToken } = useAuth();

  const api = useMemo(() => {
    const instance = axios.create({ baseURL });
    
    instance.interceptors.request.use(
      async (config) => {
        try {
          const token = await getToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          console.error("Error retrieving Clerk token:", error);
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    return instance;
  }, [getToken]);

  return api;
}

export default baseApi;
