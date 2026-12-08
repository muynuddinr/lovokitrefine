"use client";

import { useState } from "react";
import { CheckCircle2, LayoutTemplate } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";

export default function AdminContentManagementPage() {
  const { sections, toggleSection, settings, updateSettings } = useAdminStore();
  const [announcementOverride, setAnnouncementOverride] = useState<string | null>(
    null
  );
  const [saved, setSaved] = useState(false);
  const announcement = announcementOverride ?? settings.announcementText;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          Website Content Management
        </h1>
        <p className="mt-1 text-xs text-[#777777] sm:text-sm">
          Enable or disable homepage sections and update top announcement messaging
          without editing code.
        </p>
      </div>

      {/* Announcement Bar Editor */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateSettings({ ...settings, announcementText: announcement });
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        }}
        className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#111111]">
            Top Announcement Bar Copy
          </h2>
          {saved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5B900] px-3 py-1 text-xs font-semibold text-[#111111]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={announcement}
            onChange={(e) => setAnnouncementOverride(e.target.value)}
            className="h-11 flex-1 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm"
          />
          <button
            type="submit"
            className="h-11 rounded-full bg-[#F5B900] px-6 text-xs font-semibold text-[#111111]"
          >
            Update Copy
          </button>
        </div>
      </form>

      {/* Homepage Section Visibility */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[#111111]">
          <LayoutTemplate className="h-4 w-4 text-[#F5B900]" />
          Homepage Sections Visibility
        </h2>

        <div className="divide-y divide-[#EAEAEA]">
          {sections.map((sec) => (
            <div
              key={sec.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-[#111111]">{sec.label}</p>
                <p className="text-xs text-[#777777]">{sec.description}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleSection(sec.id)}
                className={`self-start rounded-full px-4 py-1.5 font-mono text-xs font-bold transition sm:self-auto ${
                  sec.enabled
                    ? "bg-[#111111] text-white"
                    : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777]"
                }`}
              >
                {sec.enabled ? "Enabled" : "Disabled"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
