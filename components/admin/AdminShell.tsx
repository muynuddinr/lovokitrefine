"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  Boxes,
  ChevronRight,
  ExternalLink,
  FileSpreadsheet,
  FileUp,
  FolderInput,
  FolderTree,
  Heart,
  History,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  PackagePlus,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
  Truck,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdminStore } from "./AdminStoreProvider";

interface NavGroup {
  label: string;
  items: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const SIDEBAR_GROUPS: NavGroup[] = [
  {
    label: "OVERVIEW",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "CATALOGUE MANAGEMENT",
    items: [
      { href: "/admin/brands", label: "Brands", icon: Award },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/admin/subcategories", label: "Subcategories", icon: Layers },
      { href: "/admin/products", label: "All Products", icon: Package },
      { href: "/admin/products/new", label: "Add Product", icon: PackagePlus },
      { href: "/admin/collections", label: "Product Collections", icon: Sparkles },
    ],
  },
  {
    label: "PRODUCT IMPORT TOOLS",
    items: [
      { href: "/admin/import/products", label: "Product Importer", icon: UploadCloud },
      { href: "/admin/import/categories", label: "Category Importer", icon: FolderInput },
      { href: "/admin/import/subcategories", label: "Subcategory Importer", icon: Layers },
      { href: "/admin/import/prices", label: "Price Importer (Excel)", icon: FileUp },
      { href: "/admin/import/history", label: "Import History", icon: History },
    ],
  },
  {
    label: "SALES MANAGEMENT",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
      { href: "/admin/returns", label: "Returns", icon: RotateCcw },
      { href: "/admin/deliveries", label: "Deliveries", icon: Truck },
      { href: "/admin/carts", label: "Shopping Carts", icon: ShoppingBag },
      { href: "/admin/wishlists", label: "Wishlists", icon: Heart },
    ],
  },
  {
    label: "CUSTOMER MANAGEMENT",
    items: [
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/enquiries", label: "Contact Inquiries", icon: MessageSquare },
      { href: "/admin/newsletter", label: "Newsletter Subscribers", icon: Mail },
      { href: "/admin/reviews", label: "Reviews", icon: Star },
      { href: "/admin/tickets", label: "Support Tickets", icon: LifeBuoy },
    ],
  },
  {
    label: "BUSINESS MANAGEMENT",
    items: [
      { href: "/admin/reports", label: "Reports", icon: FileSpreadsheet },
      { href: "/admin/coupons", label: "Promotions & Coupons", icon: Tag },
      { href: "/admin/inventory", label: "Inventory", icon: Boxes },
    ],
  },
  {
    label: "SYSTEM MANAGEMENT",
    items: [
      { href: "/admin/users", label: "Administration", icon: Shield },
      { href: "/admin/roles", label: "User Roles & Permissions", icon: ShieldCheck },
      { href: "/admin/settings", label: "Settings & Security", icon: Settings },
      { href: "/admin/activity-logs", label: "Activity Logs", icon: Activity },
    ],
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currentRole,
    adminUser,
    isLoading,
    loadError,
    refreshWorkspace,
    orders,
    enquiries,
    products,
    tickets,
  } = useAdminStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const pendingOrdersCount = orders.filter(
    (o) => o.orderStatus === "New" || o.orderStatus === "Processing"
  ).length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === "New").length;
  const lowStockCount = products.filter(
    (p) => (p.stockQuantity ?? 0) <= p.lowStockThreshold
  ).length;
  const openTicketsCount = tickets.filter(
    (t) => t.status === "Open" || t.status === "In Progress"
  ).length;

  const isRouteActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    if (href === "/admin/products" && pathname === "/admin/products/new") return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/admin/login");
    router.refresh();
  };

  const SidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col bg-white border-r border-[#EAEAEA]">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#EAEAEA] px-4">
        <Link href="/admin" className="flex items-center gap-2.5 overflow-hidden">
          <Image
            src="/logo.png"
            alt="LOVOKIT Admin"
            width={132}
            height={36}
            className={cn(
              "object-contain transition-all",
              collapsed && !isMobile ? "h-6 w-8 object-left" : "h-7 w-auto"
            )}
            priority
          />
          {(!collapsed || isMobile) && (
            <span className="rounded-full bg-[#F5B900] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#111111]">
              ADMIN
            </span>
          )}
        </Link>

        {!isMobile ? (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#777777] transition hover:border-[#111111] hover:text-[#111111]"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#111111]"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <p className="mb-1.5 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#777777]">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.href);
                const badgeCount =
                  item.href === "/admin/orders"
                    ? pendingOrdersCount
                    : item.href === "/admin/enquiries"
                    ? newEnquiriesCount
                    : item.href === "/admin/inventory"
                    ? lowStockCount
                    : item.href === "/admin/tickets"
                    ? openTicketsCount
                    : 0;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={cn(
                        "group flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition",
                        active
                          ? "bg-[#111111] text-white font-semibold"
                          : "text-[#555555] hover:bg-[#F7F7F5] hover:text-[#111111]"
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active
                              ? "text-[#F5B900]"
                              : "text-[#777777] group-hover:text-[#111111]"
                          )}
                        />
                        {(!collapsed || isMobile) && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </span>

                      {(!collapsed || isMobile) && badgeCount > 0 && (
                        <span
                          className={cn(
                            "ml-2 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold",
                            active
                              ? "bg-[#F5B900] text-[#111111]"
                              : "bg-[#F7F7F5] text-[#111111] border border-[#EAEAEA]"
                          )}
                        >
                          {badgeCount}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#EAEAEA] p-3 space-y-2">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 py-2 text-xs font-semibold text-[#111111] transition hover:border-[#111111] hover:bg-white"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          {(!collapsed || isMobile) && <span>View Storefront</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EAEAEA] bg-white px-3 py-2 text-xs font-semibold text-[#777777] transition hover:border-[#111111] hover:text-[#111111]"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111] flex">
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-200",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-30 transition-all duration-200",
            collapsed ? "w-[72px]" : "w-64"
          )}
        >
          {SidebarContent(false)}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#111111]/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-72">{SidebarContent(true)}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#EAEAEA] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAEA] text-[#111111] lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5 text-xs text-[#777777]">
              <Link href="/admin" className="font-semibold text-[#111111] hover:underline">
                LOVOKIT Admin
              </Link>
              {pathname !== "/admin" && (
                <>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <span className="capitalize font-medium text-[#111111]">
                    {pathname.replace("/admin/", "").replaceAll("/", " · ")}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F5B900]" />
              <span className="font-mono text-[11px] font-semibold text-[#111111]">
                {adminUser?.email || "Authenticated Admin"}
              </span>
              <span className="rounded-full bg-[#111111] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#F5B900]">
                {currentRole}
              </span>
            </div>

            <Link
              href="/admin/import/products"
              className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-full border border-[#111111] bg-white px-3.5 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              Import URL
            </Link>

            <Link
              href="/admin/products/new"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F5B900] px-4 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
            >
              + Add Product
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#777777] hover:border-[#111111] hover:text-[#111111]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {loadError && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => void refreshWorkspace()}
                className="rounded-full bg-[#111111] px-3.5 py-1 text-[11px] font-semibold text-white"
              >
                Retry Supabase Sync
              </button>
            </div>
          )}
          {isLoading && (
            <div className="space-y-4">
              <div className="h-8 w-64 animate-pulse rounded-xl bg-[#EAEAEA]" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="h-28 animate-pulse rounded-2xl border border-[#EAEAEA] bg-white" />
                <div className="h-28 animate-pulse rounded-2xl border border-[#EAEAEA] bg-white" />
                <div className="h-28 animate-pulse rounded-2xl border border-[#EAEAEA] bg-white" />
              </div>
              <div className="h-72 animate-pulse rounded-3xl border border-[#EAEAEA] bg-white" />
            </div>
          )}
          <div className={isLoading ? "hidden" : undefined}>{children}</div>
        </main>
      </div>
    </div>
  );
}
