"use client";

import React, { createContext, useContext, useMemo, useSyncExternalStore } from "react";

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
  const ids = useSyncExternalStore(
    subscribeWishlist,
    getWishlistSnapshot,
    getServerSnapshot
  );

  const toggleWishlist = (productId: string) => {
    const current = getWishlistSnapshot();
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    persistWishlist(next);
  };

  const value = useMemo<WishlistContextValue>(
    () => ({
      ids,
      isWishlisted: (productId: string) => ids.includes(productId),
      toggleWishlist,
      count: ids.length,
    }),
    [ids]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return ctx;
}
