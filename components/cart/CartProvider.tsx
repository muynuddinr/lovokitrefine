"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";
import type { CartItem, CatalogProduct } from "@/lib/types/catalog";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "lovokit_cart_v1";
const CART_EVENT = "lovokit_cart_change";
const EMPTY_CART: CartItem[] = [];
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribeCart(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(CART_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(CART_EVENT, handler);
  };
}

function persistCart(next: CartItem[]) {
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedItems = next;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useCustomerAuth();
  const items = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerSnapshot
  );
  const [isOpen, setIsOpen] = useState(false);

  // Sync guest local cart with Supabase customer cart on login
  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    (async () => {
      try {
        const local = getCartSnapshot();
        const guestBag: Record<string, number> = {};
        for (const it of local) {
          if (UUID_RE.test(it.productId) && it.quantity > 0) {
            guestBag[it.productId] = it.quantity;
          }
        }
        const cartRes =
          Object.keys(guestBag).length > 0
            ? await fetch("/api/account/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ bag: guestBag }),
              })
            : await fetch("/api/account/cart", { cache: "no-store" });

        if (!cartRes.ok || !active) return;
        const cartData = (await cartRes.json()) as {
          bag?: Record<string, number>;
        };
        const bag = cartData.bag || {};
        const bagIds = Object.keys(bag).filter((id) => bag[id] > 0);
        if (bagIds.length === 0) return;

        // Hydrate full product details from local or /api/catalogue
        const currentById = new Map(local.map((c) => [c.productId, c]));
        const needsLookup = bagIds.some((id) => !currentById.has(id));
        let catProducts: CatalogProduct[] = [];
        if (needsLookup) {
          const catRes = await fetch("/api/catalogue", { cache: "no-store" });
          if (catRes.ok) {
            const c = (await catRes.json()) as { products?: CatalogProduct[] };
            catProducts = c.products || [];
          }
        }
        if (!active) return;
        const catById = new Map(catProducts.map((p) => [p.id, p]));
        const merged: CartItem[] = [];
        for (const pid of bagIds) {
          const qty = bag[pid];
          const existing = currentById.get(pid);
          if (existing) {
            merged.push({ ...existing, quantity: qty });
          } else {
            const prod = catById.get(pid);
            if (prod) {
              merged.push({
                productId: prod.id,
                slug: prod.slug,
                name: prod.name,
                modelNumber: prod.modelNumber,
                brandName: prod.brand?.name,
                imageUrl: prod.images[0],
                price: prod.price ?? 0,
                gstRate: prod.gstRate ?? 18,
                quantity: qty,
                inStock: prod.inStock,
              });
            }
          }
        }
        if (merged.length > 0) {
          persistCart(merged);
        }
      } catch {
        // Ignore transient sync failures
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const syncLine = (productId: string, quantity: number) => {
    if (!user?.id || !UUID_RE.test(productId)) return;
    void fetch("/api/account/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    }).catch(() => {});
  };

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    const safeQty = Math.max(1, quantity);
    const current = getCartSnapshot();
    const existing = current.find((entry) => entry.productId === item.productId);
    const nextQty = existing ? existing.quantity + safeQty : safeQty;
    const next = existing
      ? current.map((entry) =>
          entry.productId === item.productId
            ? { ...entry, quantity: nextQty }
            : entry
        )
      : [...current, { ...item, quantity: safeQty }];
    persistCart(next);
    syncLine(item.productId, nextQty);
    setIsOpen(true);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    const current = getCartSnapshot();
    const next =
      quantity <= 0
        ? current.filter((item) => item.productId !== productId)
        : current.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          );
    persistCart(next);
    syncLine(productId, Math.max(0, quantity));
  };

  const removeItem = (productId: string) => {
    const current = getCartSnapshot();
    persistCart(current.filter((item) => item.productId !== productId));
    syncLine(productId, 0);
  };

  const clearCart = () => {
    persistCart(EMPTY_CART);
    if (user?.id) {
      void fetch("/api/account/cart", { method: "DELETE" }).catch(() => {});
    }
  };

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
    return {
      items,
      isOpen,
      totalItems,
      subtotal,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, isOpen, user?.id]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
