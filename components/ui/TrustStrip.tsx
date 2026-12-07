import { Award, FileCheck2, Headphones, Truck } from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: Award,
    title: "Authorized Brand Partner",
    subtitle: "100% genuine OWON, MATRIX & Hantek instruments",
  },
  {
    icon: FileCheck2,
    title: "GST Tax Invoicing",
    subtitle: "Input tax credit ready for B2B & institutional buyers",
  },
  {
    icon: Truck,
    title: "Insured Pan-India Dispatch",
    subtitle: "Shock-safe industrial packaging & courier tracking",
  },
  {
    icon: Headphones,
    title: "Engineering Support",
    subtitle: "Specification guidance, lab quotes & warranty help",
  },
];

export function TrustStrip() {
  return (
    <section className="border-y border-[#EAEAEA] bg-[#F7F7F5]">
      <div className="container-shell py-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white text-[#111111]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#777777]">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
