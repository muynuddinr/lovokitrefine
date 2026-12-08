"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { LiveAdminWorkspacePayload } from "@/lib/supabase/admin-server";
import type {
  ActivityLogEntry,
  AdminBrand,
  AdminCartRecord,
  AdminCategory,
  AdminCoupon,
  AdminCustomer,
  AdminDeliveryRecord,
  AdminEnquiry,
  AdminOrder,
  AdminProduct,
  AdminReturnRequest,
  AdminReviewRecord,
  AdminRole,
  AdminSettingsState,
  AdminSubcategory,
  AdminSupportTicket,
  AdminUserRecord,
  AdminWishlistRecord,
  EnquiryStatus,
  HomepageBanner,
  ImportHistoryEntry,
  InventoryLogEntry,
  NewsletterSubscriber,
  OrderStatus,
  ProductStatus,
  WebsiteSectionConfig,
} from "@/lib/types/admin";

export interface AuthenticatedAdminInfo {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
}

const EMPTY_SETTINGS: AdminSettingsState = {
  storeName: "LOVOKIT",
  supportEmail: "sales@lovosis.in",
  supportPhone: "",
  address: "",
  defaultGstRate: 18,
  companyGstin: "",
  freeShippingThreshold: 10000,
  standardShippingFee: 0,
  razorpayMode: "Live",
  enablePoCheckout: true,
  notifyNewOrders: true,
  notifyLowStock: true,
  notifyEnquiries: true,
  require2FaForAdmins: false,
  announcementText: "",
};

interface AdminStoreValue {
  products: AdminProduct[];
  categories: AdminCategory[];
  subcategories: AdminSubcategory[];
  brands: AdminBrand[];
  orders: AdminOrder[];
  returns: AdminReturnRequest[];
  deliveries: AdminDeliveryRecord[];
  carts: AdminCartRecord[];
  wishlists: AdminWishlistRecord[];
  customers: AdminCustomer[];
  inventoryLogs: InventoryLogEntry[];
  coupons: AdminCoupon[];
  enquiries: AdminEnquiry[];
  reviews: AdminReviewRecord[];
  tickets: AdminSupportTicket[];
  importHistory: ImportHistoryEntry[];
  activityLogs: ActivityLogEntry[];
  banners: HomepageBanner[];
  sections: WebsiteSectionConfig[];
  subscribers: NewsletterSubscriber[];
  adminUsers: AdminUserRecord[];
  settings: AdminSettingsState;
  currentRole: AdminRole;
  adminUser: AuthenticatedAdminInfo | null;
  isLoading: boolean;
  loadError: string | null;
  isLiveSupabase: boolean;
  setCurrentRole: (role: AdminRole) => void;
  refreshWorkspace: () => Promise<void>;
  updateAdminProfile: (name: string) => void;

  saveProduct: (product: AdminProduct) => void;
  deleteProduct: (id: string) => void;
  updateProductStatus: (
    id: string,
    status: ProductStatus
  ) => Promise<{ ok: boolean; error?: string }>;
  bulkUpdateProductStatus: (
    ids: string[],
    status: ProductStatus
  ) => Promise<{
    ok: boolean;
    successCount: number;
    failureCount: number;
    error?: string;
  }>;
  bulkDeleteProducts: (
    ids: string[]
  ) => Promise<{ ok: boolean; successCount: number; failureCount: number; error?: string }>;
  applyPriceUpdates: (
    updates: { productId: string; newPrice: number }[],
    sourceLabel: string
  ) => void;
  adjustStock: (productId: string, delta: number, reason: string) => void;

  saveCategory: (cat: AdminCategory) => void;
  deleteCategory: (id: string) => void;

  saveSubcategory: (sub: AdminSubcategory) => void;
  deleteSubcategory: (id: string) => void;

  saveBrand: (brand: AdminBrand) => void;
  deleteBrand: (id: string) => void;

  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  updateReturnStatus: (
    id: string,
    returnStatus: AdminReturnRequest["returnStatus"],
    refundStatus: AdminReturnRequest["refundStatus"]
  ) => void;
  updateDeliveryStatus: (
    id: string,
    shippingStatus: AdminDeliveryRecord["shippingStatus"],
    trackingNumber: string,
    carrier: string
  ) => void;
  updateCustomerStatus: (customerId: string, status: AdminCustomer["status"]) => void;

  saveCoupon: (coupon: AdminCoupon) => void;
  deleteCoupon: (id: string) => void;

  updateEnquiry: (id: string, status: EnquiryStatus, adminNotes: string) => void;
  updateReviewStatus: (id: string, status: AdminReviewRecord["status"]) => void;
  updateTicket: (
    id: string,
    status: AdminSupportTicket["status"],
    lastReply: string
  ) => void;

  addImportHistory: (entry: ImportHistoryEntry) => void;
  logActivity: (action: string, module: string, target: string) => void;

  saveBanner: (banner: HomepageBanner) => void;
  toggleSection: (id: string) => void;

  saveAdminUser: (user: AdminUserRecord) => void;
  removeAdminUser: (id: string) => void;
  updateSettings: (next: AdminSettingsState) => void;
}

const AdminStoreContext = createContext<AdminStoreValue | null>(null);

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [subcategories, setSubcategories] = useState<AdminSubcategory[]>([]);
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [returns, setReturns] = useState<AdminReturnRequest[]>([]);
  const [deliveries, setDeliveries] = useState<AdminDeliveryRecord[]>([]);
  const [carts, setCarts] = useState<AdminCartRecord[]>([]);
  const [wishlists, setWishlists] = useState<AdminWishlistRecord[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLogEntry[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRecord[]>([]);
  const [tickets, setTickets] = useState<AdminSupportTicket[]>([]);
  const [importHistory, setImportHistory] = useState<ImportHistoryEntry[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
  const [banners, setBanners] = useState<HomepageBanner[]>([]);
  const [sections, setSections] = useState<WebsiteSectionConfig[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [settings, setSettings] = useState<AdminSettingsState>(EMPTY_SETTINGS);

  const [currentRole, setCurrentRole] = useState<AdminRole>("Super Admin");
  const [adminUser, setAdminUser] = useState<AuthenticatedAdminInfo | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLiveSupabase, setIsLiveSupabase] = useState(false);

  const isLoading = pathname !== "/admin/login" && loadingWorkspace;

  const hydrateFromLive = useCallback((ws: LiveAdminWorkspacePayload) => {
    setBrands(ws.brands);
    setCategories(ws.categories);
    setSubcategories(ws.subcategories);
    setProducts(ws.products);
    setOrders(ws.orders);
    setDeliveries(ws.deliveries);
    setReturns(ws.returns);
    setCarts(ws.carts);
    setWishlists(ws.wishlists);
    setCustomers(ws.customers);
    setAdminUsers(ws.adminUsers);
    setEnquiries(ws.enquiries);
    setSubscribers(ws.subscribers);
    setReviews(ws.reviews);
    setTickets(ws.tickets);
    setImportHistory(ws.importHistory);
    setInventoryLogs(ws.inventoryLogs);
    setActivityLogs(ws.activityLogs);
    setCoupons(ws.coupons);
    setBanners(ws.banners);
    setSections(ws.sections);
    setSettings(ws.settings);
    setIsLiveSupabase(true);
    setLoadError(null);
  }, []);

  const refreshWorkspace = useCallback(async () => {
    try {
      const [sessionRes, wsRes] = await Promise.all([
        fetch("/api/admin/auth/session", { cache: "no-store" }),
        fetch("/api/admin/workspace", { cache: "no-store" }),
      ]);
      setLoadError(null);

      if (sessionRes.status === 401 || wsRes.status === 401) {
        const nextUrl =
          pathname && pathname.startsWith("/admin") && pathname !== "/admin/login"
            ? `/admin/login?next=${encodeURIComponent(pathname)}`
            : "/admin/login";
        router.replace(nextUrl);
        return;
      }

      if (sessionRes.ok) {
        const sessionData = (await sessionRes.json()) as {
          authenticated?: boolean;
          user?: AuthenticatedAdminInfo;
        };
        if (sessionData.user) {
          setAdminUser(sessionData.user);
          setCurrentRole(sessionData.user.role);
        }
      }

      if (!wsRes.ok) {
        const errBody = (await wsRes.json().catch(() => ({}))) as {
          error?: string;
        };
        setLoadError(
          errBody.error || "Unable to fetch admin workspace from Supabase."
        );
        return;
      }

      const data = (await wsRes.json()) as LiveAdminWorkspacePayload;
      if (data.source === "supabase") {
        hydrateFromLive(data);
      }
    } catch {
      setLoadError("Network error while loading live Supabase workspace.");
    } finally {
      setLoadingWorkspace(false);
    }
  }, [hydrateFromLive, pathname, router]);

  useEffect(() => {
    if (pathname === "/admin/login") return;
    let active = true;
    Promise.all([
      fetch("/api/admin/auth/session", { cache: "no-store" }),
      fetch("/api/admin/workspace", { cache: "no-store" }),
    ])
      .then(async ([sessionRes, wsRes]) => {
        if (!active) return;
        setLoadError(null);
        if (sessionRes.status === 401 || wsRes.status === 401) {
          const nextUrl =
            pathname && pathname.startsWith("/admin") && pathname !== "/admin/login"
              ? `/admin/login?next=${encodeURIComponent(pathname)}`
              : "/admin/login";
          router.replace(nextUrl);
          return;
        }
        if (sessionRes.ok) {
          const sessionData = (await sessionRes.json()) as {
            user?: AuthenticatedAdminInfo;
          };
          if (active && sessionData.user) {
            setAdminUser(sessionData.user);
            setCurrentRole(sessionData.user.role);
          }
        }
        if (!wsRes.ok) {
          const errBody = (await wsRes.json().catch(() => ({}))) as {
            error?: string;
          };
          if (active) {
            setLoadError(
              errBody.error || "Unable to fetch admin workspace from Supabase."
            );
          }
          return;
        }
        const data = (await wsRes.json()) as LiveAdminWorkspacePayload;
        if (active && data.source === "supabase") {
          hydrateFromLive(data);
        }
      })
      .catch(() => {
        if (active) {
          setLoadError("Network error while loading live Supabase workspace.");
        }
      })
      .finally(() => {
        if (active) setLoadingWorkspace(false);
      });

    return () => {
      active = false;
    };
  }, [pathname, hydrateFromLive, router]);

  const dispatchSync = useCallback(
    (
      action: string,
      payload: Record<string, unknown>,
      refreshAfter = false
    ) => {
      void fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      })
        .then(async (res) => {
          if (res.status === 401) {
            router.replace("/admin/login");
            return;
          }
          if (!res.ok) {
            const err = (await res.json().catch(() => ({}))) as {
              error?: string;
            };
            if (err.error) setLoadError(err.error);
            return;
          }
          if (refreshAfter) {
            void refreshWorkspace();
          }
        })
        .catch(() => {
          setLoadError("Unable to sync update to Supabase.");
        });
    },
    [refreshWorkspace, router]
  );

  const logActivity = (action: string, moduleName: string, target: string) => {
    setActivityLogs((prev) => [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actor: adminUser?.email || "Administrator",
        role: currentRole,
        action,
        module: moduleName,
        target,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const updateAdminProfile = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setAdminUser((prev) => (prev ? { ...prev, name: trimmed } : prev));
    dispatchSync("saveAdminProfile", { name: trimmed }, true);
  };

  const saveProduct = (product: AdminProduct) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      return exists
        ? prev.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev];
    });
    logActivity("Saved product", "Products", product.modelNumber || product.name);
    dispatchSync(
      "saveProduct",
      product as unknown as Record<string, unknown>,
      true
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    logActivity("Deleted product", "Products", id);
    dispatchSync("deleteProduct", { id }, true);
  };

  const updateProductStatus = async (
    id: string,
    status: ProductStatus
  ): Promise<{ ok: boolean; error?: string }> => {
    const previous = products.find((p) => p.id === id);
    const prevStatus = previous?.status;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status, updatedAt: new Date().toISOString() } : p
      )
    );
    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateProductStatus", payload: { id, status } }),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return { ok: false, error: "Session expired." };
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        if (prevStatus) {
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? { ...p, status: prevStatus } : p))
          );
        }
        return { ok: false, error: data.error || "Failed to update product status." };
      }
      logActivity(`Set product status to ${status}`, "Products", previous?.modelNumber || id);
      return { ok: true };
    } catch {
      if (prevStatus) {
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, status: prevStatus } : p))
        );
      }
      return { ok: false, error: "Network error updating product status." };
    }
  };

  const bulkUpdateProductStatus = async (
    ids: string[],
    status: ProductStatus
  ): Promise<{
    ok: boolean;
    successCount: number;
    failureCount: number;
    error?: string;
  }> => {
    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bulkUpdateProducts", payload: { ids, status } }),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return {
          ok: false,
          successCount: 0,
          failureCount: ids.length,
          error: "Session expired.",
        };
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        successCount?: number;
        failureCount?: number;
        succeededIds?: string[];
        error?: string;
      };
      if (!res.ok) {
        return {
          ok: false,
          successCount: 0,
          failureCount: ids.length,
          error: data.error || "Bulk status update failed.",
        };
      }
      const updatedSet = new Set(
        Array.isArray(data.succeededIds) && data.succeededIds.length > 0
          ? data.succeededIds
          : data.ok
            ? ids
            : []
      );
      if (updatedSet.size > 0) {
        const nowIso = new Date().toISOString();
        setProducts((prev) =>
          prev.map((p) =>
            updatedSet.has(p.id) ? { ...p, status, updatedAt: nowIso } : p
          )
        );
      }
      const successCount = data.successCount ?? updatedSet.size;
      const failureCount = data.failureCount ?? Math.max(0, ids.length - successCount);
      logActivity(
        `Bulk set status to ${status}`,
        "Products",
        `${successCount} updated${failureCount > 0 ? `, ${failureCount} failed` : ""}`
      );
      return {
        ok: failureCount === 0,
        successCount,
        failureCount,
        error: data.error,
      };
    } catch {
      return {
        ok: false,
        successCount: 0,
        failureCount: ids.length,
        error: "Network error during bulk status update.",
      };
    }
  };

  const bulkDeleteProducts = async (
    ids: string[]
  ): Promise<{
    ok: boolean;
    successCount: number;
    failureCount: number;
    error?: string;
  }> => {
    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bulkDeleteProducts", payload: { ids } }),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return {
          ok: false,
          successCount: 0,
          failureCount: ids.length,
          error: "Session expired.",
        };
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        successCount?: number;
        failureCount?: number;
        error?: string;
      };
      if (!res.ok) {
        return {
          ok: false,
          successCount: 0,
          failureCount: ids.length,
          error: data.error || "Bulk delete failed.",
        };
      }
      const idSet = new Set(ids);
      setProducts((prev) => prev.filter((p) => !idSet.has(p.id)));
      const successCount = data.successCount ?? ids.length;
      const failureCount = data.failureCount ?? 0;
      logActivity("Bulk deleted products", "Products", `${successCount} SKUs`);
      return { ok: failureCount === 0, successCount, failureCount };
    } catch {
      return {
        ok: false,
        successCount: 0,
        failureCount: ids.length,
        error: "Network error during bulk deletion.",
      };
    }
  };

  const applyPriceUpdates = (
    updates: { productId: string; newPrice: number }[],
    sourceLabel: string
  ) => {
    const map = new Map(updates.map((u) => [u.productId, u.newPrice]));
    setProducts((prev) =>
      prev.map((p) => {
        const nextPrice = map.get(p.id);
        if (nextPrice === undefined) return p;
        return {
          ...p,
          price: nextPrice,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    logActivity(
      `Applied ${updates.length} price updates from Excel`,
      "Price Importer",
      sourceLabel
    );
    dispatchSync("applyExcelPrices", { updates }, true);
  };

  const adjustStock = (productId: string, delta: number, reason: string) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    const previousQty = target.stockQuantity ?? 0;
    const newQty = Math.max(0, previousQty + delta);
    const resolvedReason = reason || "Manual stock adjustment";

    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              stockQuantity: newQty,
              inStock: newQty > 0,
              updatedAt: new Date().toISOString(),
            }
          : p
      )
    );
    setInventoryLogs((logs) => [
      {
        id: `inv-${Date.now()}`,
        productId: target.id,
        productName: target.name,
        sku: target.sku || target.modelNumber || "N/A",
        delta,
        previousQty,
        newQty,
        reason: resolvedReason,
        actor: adminUser?.email || currentRole,
        timestamp: new Date().toISOString(),
      },
      ...logs,
    ]);
    dispatchSync("adjustStock", {
      productId,
      sku: target.sku || target.modelNumber || "N/A",
      productName: target.name,
      delta,
      previousQty,
      newQty,
      reason: resolvedReason,
    });
  };

  const saveCategory = (cat: AdminCategory) => {
    setCategories((prev) => {
      const exists = prev.some((c) => c.id === cat.id);
      return exists ? prev.map((c) => (c.id === cat.id ? cat : c)) : [cat, ...prev];
    });
    logActivity("Saved category", "Categories", cat.name);
    dispatchSync("saveCategory", cat as unknown as Record<string, unknown>, true);
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    logActivity("Deleted category", "Categories", id);
    dispatchSync("deleteCategory", { id }, true);
  };

  const saveSubcategory = (sub: AdminSubcategory) => {
    setSubcategories((prev) => {
      const exists = prev.some((s) => s.id === sub.id);
      return exists ? prev.map((s) => (s.id === sub.id ? sub : s)) : [sub, ...prev];
    });
    logActivity("Saved subcategory", "Subcategories", sub.name);
    dispatchSync(
      "saveSubcategory",
      sub as unknown as Record<string, unknown>,
      true
    );
  };

  const deleteSubcategory = (id: string) => {
    setSubcategories((prev) => prev.filter((s) => s.id !== id));
    logActivity("Deleted subcategory", "Subcategories", id);
    dispatchSync("deleteSubcategory", { id }, true);
  };

  const saveBrand = (brand: AdminBrand) => {
    setBrands((prev) => {
      const exists = prev.some((b) => b.id === brand.id);
      return exists
        ? prev.map((b) => (b.id === brand.id ? brand : b))
        : [brand, ...prev];
    });
    setCategories((prevCats) =>
      prevCats.map((cat) => {
        const shouldLink = brand.categoryIds.includes(cat.id);
        const current = new Set(cat.brandIds ?? []);
        if (shouldLink) current.add(brand.id);
        else current.delete(brand.id);
        return { ...cat, brandIds: Array.from(current) };
      })
    );
    logActivity("Saved brand & category associations", "Brands", brand.name);
    dispatchSync("saveBrand", brand as unknown as Record<string, unknown>, true);
  };

  const deleteBrand = (id: string) => {
    setBrands((prev) => prev.filter((b) => b.id !== id));
    logActivity("Deleted brand", "Brands", id);
    dispatchSync("deleteBrand", { id }, true);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, note?: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus: status,
              paymentStatus: status === "Refunded" ? "Refunded" : o.paymentStatus,
              timeline: [
                ...o.timeline,
                {
                  title: `Status updated to ${status}`,
                  timestamp: new Date().toLocaleString("en-IN"),
                  note,
                },
              ],
            }
          : o
      )
    );
    logActivity(`Updated order status to ${status}`, "Orders", orderId);
    dispatchSync("updateOrderStatus", { orderId, status, note });
  };

  const updateReturnStatus = (
    id: string,
    returnStatus: AdminReturnRequest["returnStatus"],
    refundStatus: AdminReturnRequest["refundStatus"]
  ) => {
    setReturns((prev) =>
      prev.map((r) => (r.id === id ? { ...r, returnStatus, refundStatus } : r))
    );
    logActivity(`Updated return ${returnStatus}`, "Returns", id);
    dispatchSync("updateReturnStatus", { id, returnStatus, refundStatus });
  };

  const updateDeliveryStatus = (
    id: string,
    shippingStatus: AdminDeliveryRecord["shippingStatus"],
    trackingNumber: string,
    carrier: string
  ) => {
    setDeliveries((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              shippingStatus,
              trackingNumber,
              carrier,
              timeline: [
                ...d.timeline,
                {
                  stage: shippingStatus,
                  location: carrier,
                  time: new Date().toLocaleString("en-IN"),
                },
              ],
            }
          : d
      )
    );
    logActivity(`Updated delivery to ${shippingStatus}`, "Deliveries", trackingNumber);
    dispatchSync("updateDeliveryStatus", {
      id,
      shippingStatus,
      trackingNumber,
      carrier,
    });
  };

  const updateCustomerStatus = (
    customerId: string,
    status: AdminCustomer["status"]
  ) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, status } : c))
    );
    logActivity(`Updated customer status to ${status}`, "Customers", customerId);
    dispatchSync("updateCustomerStatus", { customerId, status });
  };

  const saveCoupon = (coupon: AdminCoupon) => {
    setCoupons((prev) => {
      const exists = prev.some((c) => c.id === coupon.id);
      const next = exists
        ? prev.map((c) => (c.id === coupon.id ? coupon : c))
        : [coupon, ...prev];
      dispatchSync("saveJsonSetting", { key: "coupons_json", value: next });
      return next;
    });
    logActivity("Saved coupon", "Promotions", coupon.code);
  };

  const deleteCoupon = (id: string) => {
    setCoupons((prev) => {
      const next = prev.filter((c) => c.id !== id);
      dispatchSync("saveJsonSetting", { key: "coupons_json", value: next });
      return next;
    });
    logActivity("Deleted coupon", "Promotions", id);
  };

  const updateEnquiry = (
    id: string,
    status: EnquiryStatus,
    adminNotes: string
  ) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status, adminNotes } : e))
    );
    dispatchSync("updateEnquiry", { id, status, adminNotes });
  };

  const updateReviewStatus = (id: string, status: AdminReviewRecord["status"]) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    dispatchSync("updateReviewStatus", { id, status });
  };

  const updateTicket = (
    id: string,
    status: AdminSupportTicket["status"],
    lastReply: string
  ) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              lastReply,
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
    dispatchSync("updateTicket", { id, status, lastReply });
  };

  const addImportHistory = (entry: ImportHistoryEntry) => {
    const resolvedEntry: ImportHistoryEntry = {
      ...entry,
      actor: adminUser?.email || entry.actor,
    };
    setImportHistory((prev) => [resolvedEntry, ...prev]);
    logActivity(
      `Executed ${resolvedEntry.type}`,
      "Product Importer",
      resolvedEntry.sourceLabel
    );
    dispatchSync(
      "logImportHistory",
      resolvedEntry as unknown as Record<string, unknown>
    );
  };

  const saveBanner = (banner: HomepageBanner) => {
    setBanners((prev) => {
      const exists = prev.some((b) => b.id === banner.id);
      const next = exists
        ? prev.map((b) => (b.id === banner.id ? banner : b))
        : [banner, ...prev];
      dispatchSync("saveJsonSetting", { key: "banners_json", value: next });
      return next;
    });
    logActivity("Updated homepage banner", "Content", banner.title);
  };

  const toggleSection = (id: string) => {
    setSections((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s));
      dispatchSync("saveJsonSetting", { key: "sections_json", value: next });
      return next;
    });
  };

  const saveAdminUser = (user: AdminUserRecord) => {
    setAdminUsers((prev) => {
      const exists = prev.some((u) => u.id === user.id);
      return exists ? prev.map((u) => (u.id === user.id ? user : u)) : [user, ...prev];
    });
  };

  const removeAdminUser = (id: string) => {
    setAdminUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const updateSettings = (next: AdminSettingsState) => {
    setSettings(next);
    logActivity("Updated store settings", "Settings", next.storeName);
    dispatchSync("updateSettings", next as unknown as Record<string, unknown>);
  };

  return (
    <AdminStoreContext.Provider
      value={{
        products,
        categories,
        subcategories,
        brands,
        orders,
        returns,
        deliveries,
        carts,
        wishlists,
        customers,
        inventoryLogs,
        coupons,
        enquiries,
        reviews,
        tickets,
        importHistory,
        activityLogs,
        banners,
        sections,
        subscribers,
        adminUsers,
        settings,
        currentRole,
        adminUser,
        isLoading,
        loadError,
        isLiveSupabase,
        setCurrentRole,
        refreshWorkspace,
        updateAdminProfile,
        saveProduct,
        deleteProduct,
        updateProductStatus,
        bulkUpdateProductStatus,
        bulkDeleteProducts,
        applyPriceUpdates,
        adjustStock,
        saveCategory,
        deleteCategory,
        saveSubcategory,
        deleteSubcategory,
        saveBrand,
        deleteBrand,
        updateOrderStatus,
        updateReturnStatus,
        updateDeliveryStatus,
        updateCustomerStatus,
        saveCoupon,
        deleteCoupon,
        updateEnquiry,
        updateReviewStatus,
        updateTicket,
        addImportHistory,
        logActivity,
        saveBanner,
        toggleSection,
        saveAdminUser,
        removeAdminUser,
        updateSettings,
      }}
    >
      {children}
    </AdminStoreContext.Provider>
  );
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error("useAdminStore must be used within AdminStoreProvider");
  }
  return ctx;
}
