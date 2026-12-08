"use client";

import Image from "next/image";
import { useState } from "react";
import { Edit2, Eye, EyeOff, Plus, X } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { HomepageBanner } from "@/lib/types/admin";

export default function AdminBannersPage() {
  const { banners, saveBanner } = useAdminStore();
  const [editing, setEditing] = useState<HomepageBanner | null>(null);

  const openNew = () => {
    setEditing({
      id: `ban-${Date.now()}`,
      slot: "Promotional",
      badge: "Campaign",
      title: "",
      subtitle: "",
      ctaLabel: "Shop Now",
      ctaHref: "/shop",
      imageUrl: "/images/hero-bench.jpg",
      active: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Homepage &amp; Promotional Banners
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Control hero imagery, campaign messaging, CTAs, and active promotional slots.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
        >
          <Plus className="h-4 w-4" />
          Add Banner
        </button>
      </div>

      <div className="space-y-4">
        {banners.length === 0 ? (
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-12 text-center text-sm text-[#777777]">
            No promotional banners configured yet. Click <strong className="text-[#111111]">Add Banner</strong> to create one.
          </div>
        ) : (
        banners.map((ban) => (
          <div
            key={ban.id}
            className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white lg:grid-cols-12"
          >
            <div className="relative min-h-[180px] bg-[#F7F7F5] lg:col-span-4">
              <Image
                src={ban.imageUrl}
                alt={ban.title}
                fill
                sizes="360px"
                className="object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#111111] px-2.5 py-1 font-mono text-[10px] font-bold text-[#F5B900]">
                {ban.slot}
              </span>
            </div>

            <div className="flex flex-col justify-between p-6 lg:col-span-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F5B900] px-3 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                    {ban.badge}
                  </span>
                  <button
                    type="button"
                    onClick={() => saveBanner({ ...ban, active: !ban.active })}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-semibold ${
                      ban.active
                        ? "bg-[#111111] text-white"
                        : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777]"
                    }`}
                  >
                    {ban.active ? (
                      <>
                        <Eye className="h-3 w-3 text-[#F5B900]" /> Active
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Paused
                      </>
                    )}
                  </button>
                </div>

                <h2 className="mt-3 text-lg font-bold text-[#111111]">{ban.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#777777]">
                  {ban.subtitle}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAEAEA] pt-3 text-xs">
                <span className="font-mono text-[11px] text-[#777777]">
                  CTA: <strong className="text-[#111111]">{ban.ctaLabel}</strong> →{" "}
                  {ban.ctaHref}
                </span>
                <button
                  type="button"
                  onClick={() => setEditing(ban)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#EAEAEA] px-3.5 text-xs font-semibold text-[#111111] hover:border-[#111111]"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit Banner
                </button>
              </div>
            </div>
          </div>
        ))
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#111111]/45"
            onClick={() => setEditing(null)}
          />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveBanner(editing);
              setEditing(null);
            }}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h2 className="text-lg font-bold text-[#111111]">Edit Banner</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-4 w-4 text-[#777777]" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">Slot</label>
                  <select
                    value={editing.slot}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        slot: e.target.value as "Hero" | "Promotional",
                      })
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                  >
                    <option value="Hero">Hero</option>
                    <option value="Promotional">Promotional</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold">Badge</label>
                  <input
                    value={editing.badge}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">Headline *</label>
                <input
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold">Subtitle</label>
                <textarea
                  rows={2}
                  value={editing.subtitle}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">CTA Label</label>
                  <input
                    value={editing.ctaLabel}
                    onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">CTA URL</label>
                  <input
                    value={editing.ctaHref}
                    onChange={(e) => setEditing({ ...editing, ctaHref: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">Image URL</label>
                <input
                  value={editing.imageUrl}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 rounded-full border border-[#EAEAEA] px-5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-full bg-[#F5B900] px-6 text-xs font-semibold text-[#111111]"
              >
                Save Banner
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
