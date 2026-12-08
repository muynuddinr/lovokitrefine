"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { CustomerProfile } from "@/lib/auth/customerAuth";
import {
  consumeGoogleRedirectResult,
  signInWithGoogle,
  signOutFirebase,
} from "@/lib/firebase/client";

interface CustomerAuthContextValue {
  user: CustomerProfile | null;
  loading: boolean;
  loginWithGoogle: (remember?: boolean) => Promise<{
    user: CustomerProfile | null;
    error?: string;
  }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export const AUTH_CHANGED_EVENT = "lovokit-auth-changed";

export function CustomerAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const exchangeIdToken = useCallback(
    async (idToken: string, remember = true) => {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, remember }),
      });
      const data = (await res.json()) as {
        user?: CustomerProfile;
        error?: string;
      };
      if (!res.ok || !data.user) {
        return {
          user: null,
          error: data.error || "Could not sign in with Google.",
        };
      }
      setUser(data.user);
      window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT));
      return { user: data.user };
    },
    []
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user?: CustomerProfile | null };
        setUser(data.user ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const redirectToken = await consumeGoogleRedirectResult();
        if (redirectToken && active) {
          await exchangeIdToken(redirectToken, true);
          if (active) setLoading(false);
          return;
        }
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { user?: CustomerProfile | null };
          setUser(data.user ?? null);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    })();

    const onAuthChanged = () => {
      void refreshUser();
    };
    window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    };
  }, [exchangeIdToken, refreshUser]);

  const loginWithGoogle = useCallback(
    async (remember = true) => {
      try {
        const res = await signInWithGoogle();
        if (!res) {
          // Redirect flow initiated cleanly
          return { user: null };
        }
        return await exchangeIdToken(res.idToken, remember);
      } catch (err) {
        return {
          user: null,
          error:
            err instanceof Error
              ? err.message
              : "Google Sign-In was cancelled or failed.",
        };
      }
    },
    [exchangeIdToken]
  );

  const logout = useCallback(async () => {
    await signOutFirebase();
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT));
  }, []);

  return (
    <CustomerAuthContext.Provider
      value={{ user, loading, loginWithGoogle, logout, refreshUser }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) {
    throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  }
  return ctx;
}
