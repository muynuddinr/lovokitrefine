"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { ProductEditorForm } from "@/components/admin/ProductEditorForm";

export default function AdminEditProductPage() {
  const params = useParams<{ id: string }>();
  const { products } = useAdminStore();
  const product = products.find((p) => p.id === params.id);

  if (!product) {
    return (
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-10 text-center">
        <h1 className="text-lg font-bold text-[#111111]">Product Not Found</h1>
        <Link
          href="/admin/products"
          className="mt-4 inline-block rounded-full bg-[#F5B900] px-5 py-2 text-xs font-semibold text-[#111111]"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return <ProductEditorForm initialProduct={product} />;
}
