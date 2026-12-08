import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminStoreProvider } from "@/components/admin/AdminStoreProvider";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: {
    default: "Admin Console | LOVOKIT",
    template: "%s | LOVOKIT Admin",
  },
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center text-xs font-medium text-[#777777]">
          Loading LOVOKIT Admin Console...
        </div>
      }
    >
      <AdminStoreProvider>
        <AdminShell>{children}</AdminShell>
      </AdminStoreProvider>
    </Suspense>
  );
}
