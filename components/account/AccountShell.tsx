"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Heart,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

const ACCOUNT_NAV = [
  { href: "/account", label: "Dashboard", icon: LayoutDashboard },
  { href: "/account/profile", label: "My Profile", icon: User },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/addresses", label: "Saved Addresses", icon: MapPin },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/security", label: "Security Settings", icon: Lock },
  { href: "/account/settings", label: "Notifications & GST", icon: Bell },
];

export function useStoredProfileName() {
  if (typeof window === "undefined") {
    return { name: "Arvind Kulkarni", email: "arvind.kulkarni@apexpower.in", organization: "Apex Power & R&D Labs" };
  }
  try {
    const raw = window.localStorage.getItem("lovokit_user_v1");
    if (!raw) {
      return { name: "Arvind Kulkarni", email: "arvind.kulkarni@apexpower.in", organization: "Apex Power & R&D Labs" };
    }
    const parsed = JSON.parse(raw);
    return {
      name: parsed.name || "Arvind Kulkarni",
      email: parsed.email || "arvind.kulkarni@apexpower.in",
      organization: parsed.organization || "Apex Power & R&D Labs",
    };
  } catch {
    return { name: "Arvind Kulkarni", email: "arvind.kulkarni@apexpower.in", organization: "Apex Power & R&D Labs" };
  }
}

export function AccountShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const userSummary = useStoredProfileName();

  const initials = userSummary.name
    .split(" ")
    .map((part: string) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    try {
      localStorage.removeItem("lovokit_user_v1");
    } catch {
      // Ignore storage error
    }
    router.push("/auth/signin");
  };

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-9">
        <div className="container-shell">
          <Breadcrumbs
            items={[{ label: "Account", href: "/account" }, { label: title }]}
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#111111]">
                {title}
              </h1>
              <p className="mt-1 text-sm text-[#777777]">{subtitle}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <Link
                href="/shop"
                className="rounded-full bg-[#F5B900] px-4 py-2 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                Shop Instruments
              </Link>
              <Link
                href="/auth/signin"
                className="rounded-full border border-[#EAEAEA] bg-white px-4 py-2 text-xs font-semibold text-[#111111] transition hover:border-[#111111]"
              >
                Switch Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="container-shell grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-sm font-bold text-[#F5B900]">
                  {initials || "LK"}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#111111]">
                    {userSummary.name}
                  </p>
                  <p className="truncate text-xs text-[#777777]">
                    {userSummary.organization}
                  </p>
                </div>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-3 py-1 text-[11px] font-medium text-[#111111]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#F5B900]" />
                Verified B2B &amp; Lab Account
              </div>
            </div>

            <nav className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 space-y-1">
              {ACCOUNT_NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                      active
                        ? "border border-[#EAEAEA] bg-white font-semibold text-[#111111] shadow-xs"
                        : "text-[#777777] hover:bg-white/60 hover:text-[#111111]"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        active ? "text-[#F5B900]" : "text-[#777777]"
                      )}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[#777777] transition hover:bg-white/60 hover:text-[#111111]"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </nav>
          </aside>

          {/* Main Dashboard Area */}
          <div className="lg:col-span-9">{children}</div>
        </div>
      </section>
    </div>
  );
}
