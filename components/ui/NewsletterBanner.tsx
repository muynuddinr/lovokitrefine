"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";

export function NewsletterBanner() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok) {
        setStatus("done");
        setEmail("");
        setMessage("Subscribed to LOVOKIT catalogue & technical bulletins.");
      } else {
        const body = await res.json().catch(() => ({}));
        setStatus("error");
        setMessage(body.error || "Unable to subscribe right now. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Unable to subscribe right now. Please try again.");
    }
  };

  return (
    <section className="py-14 lg:py-16">
      <div className="container-shell">
        <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] px-6 py-10 sm:px-10 lg:px-14 lg:py-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
                <Mail className="h-3.5 w-3.5 text-[#F5B900]" />
                Technical Updates &amp; Lab Deals
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
                Stay ahead on instrumentation releases &amp; lab pricing
              </h2>
              <p className="mt-2 max-w-lg text-sm text-[#777777]">
                Receive new datasheet drops, firmware notes, and seasonal industrial
                equipment pricing directly in your inbox.
              </p>
            </div>

            <div className="lg:col-span-6">
              {status === "done" ? (
                <div className="flex items-center gap-3 rounded-2xl border border-[#EAEAEA] bg-white p-5 text-sm font-medium text-[#111111]">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#F5B900]" />
                  <span>{message}</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-2.5">
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your work or academic email"
                      className="h-12 flex-1 rounded-full border border-[#EAEAEA] bg-white px-5 text-sm text-[#111111] placeholder:text-[#777777] focus:border-[#111111] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#F5B900] px-7 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-60"
                    >
                      {status === "submitting" ? "Subscribing..." : "Subscribe"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                  {status === "error" && (
                    <p className="px-2 text-xs text-red-600">{message}</p>
                  )}
                  <p className="px-2 text-[11px] text-[#777777]">
                    No spam. Strictly product updates, calibration advisories, and catalog releases.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
