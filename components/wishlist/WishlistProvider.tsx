"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

interface WishlistContextValue {
  ids: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  count: number;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const STORAGE_KEY = "lovokit_wishlist_v1";
const WISHLIST_EVENT = "lovokit_wishlist_change";
const EMPTY_IDS: string[] = [];
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let cachedRaw: string | null = null;
let cachedIds: string[] = EMPTY_IDS;

function getWishlistSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedIds;
    cachedRaw = raw;
    if (!raw) {
      cachedIds = EMPTY_IDS;
      return cachedIds;
    }
    const parsed = JSON.parse(raw);
    cachedIds = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : EMPTY_IDS;
    return cachedIds;
  } catch {
    return EMPTY_IDS;
  }
}

function getServerSnapshot(): string[] {
  return EMPTY_IDS;
}

function subscribeWishlist(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(WISHLIST_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(WISHLIST_EVENT, handler);
  };
}

function persistWishlist(next: string[]) {
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedIds = next;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(WISHLIST_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useCustomerAuth();
  const ids = useSyncExternalStore(
    subscribeWishlist,
    getWishlistSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    (async () => {
      try {
        const guestIds = getWishlistSnapshot().filter((id) => UUID_RE.test(id));
        const res =
          guestIds.length > 0
            ? await fetch("/api/account/wishlist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productIds: guestIds }),
              })
            : await fetch("/api/account/wishlist", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { saved?: string[] };
          if (Array.isArray(data.saved)) {
            persistWishlist(data.saved);
          }
        }
      } catch {
        // Ignore offline wishlist sync error
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const toggleWishlist = (productId: string) => {
    const current = getWishlistSnapshot();
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    persistWishlist(next);

    if (user?.id && UUID_RE.test(productId)) {
      void fetch("/api/account/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { saved?: string[] } | null) => {
          if (d?.saved) persistWishlist(d.saved);
        })
        .catch(() => {});
    }
  };

  const value = useMemo<WishlistContextValue>(
    () => ({
      ids,
      isWishlisted: (productId: string) => ids.includes(productId),
      toggleWishlist,
      count: ids.length,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ids, user?.id]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return ctx;
}
