"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";

interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  userId: string | null;
  role: string | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isLoading: true,
    isAuthenticated: false,
    userId: null,
    role: null,
    isAdmin: false,
    isSuperAdmin: false,
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        const userData = data.data || data;
        setAuthState({
          isLoading: false,
          isAuthenticated: true,
          userId: userData.userId,
          role: userData.role,
          isAdmin: userData.role === "admin" || userData.role === "super_admin",
          isSuperAdmin: userData.role === "super_admin",
        });
      } else {
        setAuthState({
          isLoading: false,
          isAuthenticated: false,
          userId: null,
          role: null,
          isAdmin: false,
          isSuperAdmin: false,
        });
      }
    } catch (error) {
      setAuthState({
        isLoading: false,
        isAuthenticated: false,
        userId: null,
        role: null,
        isAdmin: false,
        isSuperAdmin: false,
      });
    }
  };

  return {
    ...authState,
    checkAuth,
  };
}
