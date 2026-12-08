"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  ImagePlus,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { AdminProduct, ProductStatus } from "@/lib/types/admin";
import type { ProductDocument, ProductSpecification } from "@/lib/types/catalog";
import { slugify } from "@/lib/utils";

const STUDIO_IMAGE_PRESETS = [
  "/images/prod-oscilloscope-owon.jpg",
  "/images/prod-dc-power-matrix.jpg",
  "/images/prod-electronic-load.jpg",
  "/images/prod-multimeter-bench.jpg",
  "/images/prod-spectrum-analyzer.jpg",
  "/images/prod-hantek-usb-dso.jpg",
  "/images/prod-lcr-meter.jpg",
  "/images/prod-trainer-kit.jpg",
  "/images/prod-bench-supply-dual.jpg",
  "/images/prod-ac-source.jpg",
];

export function ProductEditorForm({
  initialProduct,
}: {
  initialProduct?: AdminProduct;
}) {
  const router = useRouter();
  const { categories, subcategories, brands, saveProduct } = useAdminStore();

  const isNew = !initialProduct;

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [modelNumber, setModelNumber] = useState(initialProduct?.modelNumber ?? "");
  const [sku, setSku] = useState(initialProduct?.sku ?? "");
  const [brandId, setBrandId] = useState(
    initialProduct?.brand?.id ?? brands[0]?.id ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category?.id ?? categories[0]?.id ?? ""
  );
  const [subcategoryId, setSubcategoryId] = useState(
    initialProduct?.subcategory?.id ?? ""
  );
  const [price, setPrice] = useState(
    initialProduct?.price !== null && initialProduct?.price !== undefined
      ? String(initialProduct.price)
      : ""
  );
  const [compareAtPrice, setCompareAtPrice] = useState(
    initialProduct?.compareAtPrice ? String(initialProduct.compareAtPrice) : ""
  );
  const [stockQuantity, setStockQuantity] = useState(
    String(initialProduct?.stockQuantity ?? 10)
  );
  const [inStock, setInStock] = useState(initialProduct?.inStock ?? true);
  const [status, setStatus] = useState<ProductStatus>(
    initialProduct?.status ?? "Active"
  );
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(initialProduct?.description ?? "");
  const [images, setImages] = useState<string[]>(
    initialProduct?.images?.length
      ? initialProduct.images
      : ["/images/prod-oscilloscope-owon.jpg"]
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [specs, setSpecs] = useState<ProductSpecification[]>(
    initialProduct?.specifications?.length
      ? initialProduct.specifications
      : [{ group: "General", label: "Bandwidth / Rating", value: "" }]
  );
  const [features, setFeatures] = useState<string[]>(
    initialProduct?.keyFeatures?.length ? initialProduct.keyFeatures : [""]
  );
  const [applications, setApplications] = useState<string[]>(
    initialProduct?.applications?.length ? initialProduct.applications : [""]
  );
  const [documents, setDocuments] = useState<ProductDocument[]>(
    initialProduct?.documents?.length
      ? initialProduct.documents
      : [{ title: "Technical Datasheet", url: "#datasheet", type: "PDF", size: "1.5 MB" }]
  );
  const [seoTitle, setSeoTitle] = useState(initialProduct?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialProduct?.seoDescription ?? ""
  );
  const [sourceUrl, setSourceUrl] = useState(initialProduct?.sourceUrl ?? "");
  const [savedNotice, setSavedNotice] = useState(false);

  const selectedBrandObj =
    brands.find((b) => b.id === brandId) ?? brands[0] ?? null;
  const effectiveBrandId = selectedBrandObj?.id ?? "";
  const filteredCategories =
    selectedBrandObj && selectedBrandObj.categoryIds.length > 0
      ? categories.filter((c) => selectedBrandObj.categoryIds.includes(c.id))
      : categories;
  const effectiveCategoryId = filteredCategories.some((c) => c.id === categoryId)
    ? categoryId
    : filteredCategories[0]?.id ?? "";

  const filteredSubs = subcategories.filter((s) => {
    if (s.categoryId !== effectiveCategoryId) return false;
    if (!effectiveBrandId) return true;
    return (
      !s.brandIds || s.brandIds.length === 0 || s.brandIds.includes(effectiveBrandId)
    );
  });
  const effectiveSubId =
    filteredSubs.some((s) => s.id === subcategoryId)
      ? subcategoryId
      : filteredSubs[0]?.id ?? "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenBrand = selectedBrandObj;
    const chosenCat = categories.find((c) => c.id === effectiveCategoryId) ?? null;
    const chosenSub = subcategories.find((s) => s.id === effectiveSubId) ?? null;

    const qtyNum = Math.max(0, Number(stockQuantity) || 0);
    const productPayload: AdminProduct = {
      id: initialProduct?.id ?? `prod-${Date.now()}`,
      slug: slug.trim() || slugify(name),
      name: name.trim(),
      modelNumber: modelNumber.trim() || null,
      sku: sku.trim() || null,
      shortDescription: shortDescription.trim() || null,
      description: description.trim() || null,
      price: price ? Number(price) : null,
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
      gstRate: 18,
      gstIncluded: false,
      inStock: inStock && qtyNum > 0,
      stockQuantity: qtyNum,
      lowStockThreshold: initialProduct?.lowStockThreshold ?? 8,
      status,
      isFeatured: initialProduct?.isFeatured ?? false,
      isTrending: initialProduct?.isTrending ?? false,
      isBestSeller: initialProduct?.isBestSeller ?? false,
      isNewArrival: initialProduct?.isNewArrival ?? true,
      warranty: initialProduct?.warranty ?? "2 Years Manufacturer Warranty",
      leadTime: initialProduct?.leadTime ?? "Dispatches in 24 hrs",
      images: images.filter(Boolean),
      brand: chosenBrand,
      category: chosenCat,
      subcategory: chosenSub,
      specifications: specs.filter((s) => s.label.trim() && s.value.trim()),
      keyFeatures: features.map((f) => f.trim()).filter(Boolean),
      applications: applications.map((a) => a.trim()).filter(Boolean),
      documents: documents.filter((d) => d.title.trim()),
      seoTitle: seoTitle.trim() || name.trim(),
      seoDescription: seoDescription.trim() || shortDescription.trim(),
      sourceUrl: sourceUrl.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    saveProduct(productPayload);
    setSavedNotice(true);
    setTimeout(() => {
      router.push("/admin/products");
    }, 550);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#111111] hover:border-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
              {isNew ? "Add New Instrument" : `Edit ${initialProduct.modelNumber || "Product"}`}
            </h1>
            <p className="text-xs text-[#777777]">
              Configure pricing, stock, multi-image gallery, technical specifications, and
              SEO metadata.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved! Redirecting...
            </span>
          )}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProductStatus)}
            className="h-10 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111]"
          >
            <option value="Active">Status: Active</option>
            <option value="Inactive">Status: Inactive</option>
            <option value="Draft">Status: Draft</option>
          </select>
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-6 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
          >
            <Save className="h-4 w-4" />
            {isNew ? "Publish Product" : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Columns */}
        <div className="space-y-6 lg:col-span-8">
          {/* Basic Info */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
            <h2 className="text-base font-bold text-[#111111]">
              Product Identification &amp; Description
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111111]">
                  Product Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (isNew) setSlug(slugify(e.target.value));
                  }}
                  placeholder="e.g. OWON XDS3104AE 100MHz 4-Channel Oscilloscope"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111111]">
                  Model Number *
                </label>
                <input
                  required
                  type="text"
                  value={modelNumber}
                  onChange={(e) => setModelNumber(e.target.value)}
                  placeholder="e.g. XDS3104AE"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111111]">SKU *</label>
                <input
                  required
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="LVK-OWO-XDS3104AE"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm uppercase focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111111]">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-xs focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111111]">
                  Short Summary
                </label>
                <input
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Concise 1-sentence spec highlight shown on product cards"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#111111]">
                  Full Technical Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed engineering overview..."
                  className="mt-1.5 w-full rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Multi-Image Gallery */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#111111]">
                <ImagePlus className="h-4 w-4 text-[#F5B900]" />
                Product Image Gallery ({images.length})
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((img, idx) => (
                <div
                  key={`${img}-${idx}`}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5]"
                >
                  <Image
                    src={img}
                    alt=""
                    fill
                    sizes="160px"
                    className="object-contain p-3"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#111111] shadow-xs hover:text-red-600"
                    aria-label="Remove image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  {idx === 0 && (
                    <span className="absolute left-2 bottom-2 rounded-full bg-[#F5B900] px-2 py-0.5 font-mono text-[9px] font-bold text-[#111111]">
                      PRIMARY
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Paste image path or URL (e.g. /images/prod-oscilloscope-owon.jpg)"
                className="h-10 flex-1 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-xs focus:border-[#111111] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (newImageUrl.trim()) {
                    setImages((prev) => [...prev, newImageUrl.trim()]);
                    setNewImageUrl("");
                  }
                }}
                className="h-10 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white"
              >
                Add Image
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-[#777777]">Studio Presets:</span>
              {STUDIO_IMAGE_PRESETS.slice(0, 5).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setImages((prev) => [...prev, preset])}
                  className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 py-1 font-mono text-[10px] text-[#111111] hover:border-[#111111]"
                >
                  + {preset.replace("/images/prod-", "").replace(".jpg", "")}
                </button>
              ))}
            </div>
          </div>

          {/* Flexible Key-Value Technical Specifications */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#111111]">
                  Technical Specifications (Flexible Key-Value)
                </h2>
                <p className="text-xs text-[#777777]">
                  Add custom specification rows grouped by Electrical, Display, Accuracy,
                  or Interface.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSpecs((prev) => [
                    ...prev,
                    { group: "General", label: "", value: "" },
                  ])
                }
                className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F5B900] px-3.5 text-xs font-semibold text-[#111111]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Spec Row
              </button>
            </div>

            <div className="space-y-2.5">
              {specs.map((spec, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 sm:grid-cols-12 items-center"
                >
                  <input
                    type="text"
                    placeholder="Group (e.g. Acquisition)"
                    value={spec.group ?? ""}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, group: e.target.value } : s
                        )
                      )
                    }
                    className="h-9 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs sm:col-span-3"
                  />
                  <input
                    type="text"
                    placeholder="Parameter (e.g. Bandwidth)"
                    value={spec.label}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, label: e.target.value } : s
                        )
                      )
                    }
                    className="h-9 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs sm:col-span-4"
                  />
                  <input
                    type="text"
                    placeholder="Value (e.g. 100 MHz)"
                    value={spec.value}
                    onChange={(e) =>
                      setSpecs((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, value: e.target.value } : s
                        )
                      )
                    }
                    className="h-9 rounded-lg border border-[#EAEAEA] bg-white px-3 font-mono text-xs sm:col-span-4"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSpecs((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] hover:text-red-600 sm:col-span-1"
                    aria-label="Remove spec row"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Features, Applications & Datasheets */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#111111]">Key Features</h3>
                <button
                  type="button"
                  onClick={() => setFeatures((p) => [...p, ""])}
                  className="text-xs font-semibold text-[#111111] hover:underline"
                >
                  + Add
                </button>
              </div>
              {features.map((feat, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={feat}
                    onChange={(e) =>
                      setFeatures((prev) =>
                        prev.map((f, i) => (i === idx ? e.target.value : f))
                      )
                    }
                    placeholder="Engineering feature..."
                    className="h-9 flex-1 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFeatures((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-[#777777] hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#111111]">Applications</h3>
                <button
                  type="button"
                  onClick={() => setApplications((p) => [...p, ""])}
                  className="text-xs font-semibold text-[#111111] hover:underline"
                >
                  + Add
                </button>
              </div>
              {applications.map((app, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={app}
                    onChange={(e) =>
                      setApplications((prev) =>
                        prev.map((a, i) => (i === idx ? e.target.value : a))
                      )
                    }
                    placeholder="Application / industry..."
                    className="h-9 flex-1 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setApplications((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-[#777777] hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Datasheets & PDF Upload */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                <FileText className="h-4 w-4 text-[#F5B900]" />
                Datasheets &amp; PDF Documents
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDocuments((p) => [
                    ...p,
                    { title: "", url: "#datasheet", type: "PDF", size: "1.2 MB" },
                  ])
                }
                className="text-xs font-semibold text-[#111111] hover:underline"
              >
                + Add Datasheet
              </button>
            </div>
            {documents.map((doc, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 sm:grid-cols-12 items-center"
              >
                <input
                  type="text"
                  value={doc.title}
                  onChange={(e) =>
                    setDocuments((p) =>
                      p.map((d, i) => (i === idx ? { ...d, title: e.target.value } : d))
                    )
                  }
                  placeholder="Document title"
                  className="h-9 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs sm:col-span-5"
                />
                <input
                  type="text"
                  value={doc.url}
                  onChange={(e) =>
                    setDocuments((p) =>
                      p.map((d, i) => (i === idx ? { ...d, url: e.target.value } : d))
                    )
                  }
                  placeholder="PDF URL"
                  className="h-9 rounded-lg border border-[#EAEAEA] bg-white px-3 font-mono text-xs sm:col-span-4"
                />
                <input
                  type="text"
                  value={doc.size ?? ""}
                  onChange={(e) =>
                    setDocuments((p) =>
                      p.map((d, i) => (i === idx ? { ...d, size: e.target.value } : d))
                    )
                  }
                  placeholder="2.4 MB"
                  className="h-9 rounded-lg border border-[#EAEAEA] bg-white px-3 font-mono text-xs sm:col-span-2"
                />
                <button
                  type="button"
                  onClick={() => setDocuments((p) => p.filter((_, i) => i !== idx))}
                  className="flex h-9 w-9 items-center justify-center text-[#777777] hover:text-red-600 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right 4 Columns: Classification, Pricing, Stock, SEO */}
        <div className="space-y-6 lg:col-span-4">
          {/* Taxonomy */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
            <h2 className="text-base font-bold text-[#111111]">
              Brand &amp; Category Mapping
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#111111]">Brand</label>
              <select
                value={effectiveBrandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Category
              </label>
              <select
                value={effectiveCategoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm"
              >
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[10px] text-[#777777]">
                Filtered by selected brand ({filteredCategories.length} mapped).
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Subcategory
              </label>
              <select
                value={effectiveSubId}
                onChange={(e) => setSubcategoryId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm"
              >
                {filteredSubs.length === 0 ? (
                  <option value="">No mapped subcategories</option>
                ) : (
                  filteredSubs.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))
                )}
              </select>
              <p className="mt-1 text-[10px] text-[#777777]">
                Filtered by brand + category ({filteredSubs.length} mapped).
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Manufacturer / Source URL
              </label>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://manufacturer.example.com/product"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
              />
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
            <h2 className="text-base font-bold text-[#111111]">
              Pricing &amp; Inventory
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#111111]">
                  Selling Price (₹)
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111111]">
                  Compare-At MRP (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Stock Quantity
              </label>
              <input
                type="number"
                min={0}
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 font-mono text-sm"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 py-3 text-xs font-semibold text-[#111111]">
              <span>Available for Purchase</span>
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="h-4 w-4 accent-[#111111]"
              />
            </label>
          </div>

          {/* SEO */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
            <h2 className="text-base font-bold text-[#111111]">SEO Metadata</h2>
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                SEO Title
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Meta title for search engines"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                SEO Description
              </label>
              <textarea
                rows={3}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Meta description..."
                className="mt-1.5 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
