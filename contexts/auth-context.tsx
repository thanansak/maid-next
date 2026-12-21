"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { authService } from "@/services/auth";
import type { User, LoginCredentials, AuthError } from "@/types/auth";

// ============================================================
// Types
// ============================================================

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  error: AuthError | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// ============================================================
// Context
// ============================================================

export const AuthContext = createContext<AuthContextValue | null>(null);

// ============================================================
// Provider
// ============================================================

const GUEST_ROUTES = ["/login", "/register", "/forgot-password"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<AuthError | null>(null);

  // Track if initial session check has been done
  const hasFetched = useRef(false);

  // ── Fetch current user ──

  const fetchUser = useCallback(async () => {
    try {
      const { data } = await authService.getUser();
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── Login ──

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      setError(null);

      try {
        await authService.csrfCookie();
        const { data } = await authService.login(credentials);
        // Use the user data returned by the login response directly
        // instead of making a second GET /api/user request, which can
        // fail when stale session cookies from before migrate:fresh
        // prevent the new session cookie from being sent.
        setUser(data.user);
        setIsLoading(false);
        router.replace("/dashboard");
      } catch (err: unknown) {
        const axiosError = err as { response?: { data?: AuthError } };
        const authError: AuthError = axiosError.response?.data || {
          message: "An unexpected error occurred.",
        };
        setError(authError);
        throw authError;
      }
    },
    [router],
  );

  // ── Logout ──

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      router.push("/login");
    }
  }, [router]);

  // ── Initial session check ──
  // Always obtain a CSRF cookie before calling /api/user.
  // After migrate:fresh the browser may still carry stale cookies;
  // fetching csrf-cookie first guarantees a valid XSRF-TOKEN is set.

  useEffect(() => {
    const isGuestRoute = GUEST_ROUTES.some((r) => pathname.startsWith(r));
    if (isGuestRoute) {
      setIsLoading(false);
      return;
    }

    if (!hasFetched.current) {
      hasFetched.current = true;
      // Ensure CSRF cookie is fresh before checking the session.
      // If csrf fails (network/timeout), still call fetchUser so
      // isLoading never gets stuck at true.
      authService
        .csrfCookie()
        .then(() => fetchUser())
        .catch(() => {
          // CSRF failed — try fetchUser anyway; it will fail and
          // set user=null, which triggers redirect to /login.
          fetchUser();
        });
    }
  }, [fetchUser, pathname]);

  // ── Route guard ──

  useEffect(() => {
    if (isLoading) return;

    const isGuestRoute = GUEST_ROUTES.some((r) => pathname.startsWith(r));

    if (isGuestRoute && user) {
      router.replace("/dashboard");
    }

    if (!isGuestRoute && !user) {
      router.replace("/login");
    }
  }, [user, isLoading, pathname, router]);

  // ── Memoized value ──

  const value = useMemo<AuthContextValue>(
    () => ({ user, isLoading, error, login, logout, refreshUser: fetchUser }),
    [user, isLoading, error, login, logout, fetchUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
