"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  ApiClientError,
  apiGet,
  apiPost,
  setUnauthorizedListener,
} from "@/lib/api-client";
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "@/lib/auth";
import type {
  LoginPayload,
  LoginResponse,
  MeResponse,
  RegisterPayload,
  RegisterResponse,
  User,
} from "@/types/user";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<RegisterResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const clearSession = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setStatus("unauthenticated");
      return;
    }

    try {
      const response = await apiGet<MeResponse>("/me");
      setUser(response.data);
      setStatus("authenticated");
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        clearSession();
      } else {
        setUser(null);
        setStatus("unauthenticated");
      }
    }
  }, [clearSession]);

  useEffect(() => {
    setUnauthorizedListener(() => {
      setUser(null);
      setStatus("unauthenticated");
    });

    return () => {
      setUnauthorizedListener(null);
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    async function initializeAuth() {
      const token = getStoredToken();
      if (!token) {
        await Promise.resolve();
        if (isActive) {
          setUser(null);
          setStatus("unauthenticated");
        }
        return;
      }

      try {
        const response = await apiGet<MeResponse>("/me");
        if (isActive) {
          setUser(response.data);
          setStatus("authenticated");
        }
      } catch (error) {
        if (isActive) {
          if (error instanceof ApiClientError && error.status === 401) {
            clearSession();
          } else {
            setUser(null);
            setStatus("unauthenticated");
          }
        }
      }
    }

    void initializeAuth();

    return () => {
      isActive = false;
    };
  }, [clearSession]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const response = await apiPost<LoginResponse>("/login", payload, false);
      setStoredToken(response.data.access_token);
      setUser(response.data.user);
      setStatus("authenticated");
      router.replace("/posts");
    },
    [router]
  );

  const register = useCallback(async (payload: RegisterPayload) => {
    return apiPost<RegisterResponse>("/register", payload, false);
  }, []);

  const logout = useCallback(async () => {
    const token = getStoredToken();

    // Skip server revocation if no token is present locally.
    if (token) {
      try {
        await apiPost<{ message: string }>("/logout");
      } catch {
        // Local session still needs to be cleared even if the token already expired.
      }
    }

    clearSession();
    router.replace("/login");
  }, [clearSession, router]);

  return (
    <AuthContext.Provider
      value={{ user, status, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
