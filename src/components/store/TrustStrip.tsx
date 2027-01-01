import { Banknote, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { formatINR } from "@/lib/format";

interface Props {
  codEnabled: boolean;
  freeShippingThreshold: number;
}

export function TrustStrip({ codEnabled, freeShippingThreshold }: Props) {
  const items = [
    { icon: Truck, title: "Free Delivery Across India", text: `On orders above ${formatINR(freeShippingThreshold)}` },
    codEnabled
      ? { icon: Banknote, title: "Cash on Delivery Available", text: "Pay when it arrives" }
      : { icon: Banknote, title: "Secure UPI Payments", text: "Pay with any UPI app" },
    { icon: RotateCcw, title: "7-Day Easy Returns", text: "No-fuss exchanges" },
    { icon: ShieldCheck, title: "Quality Checked", text: "Inspected before dispatch" },
  ];

  return (
    <section aria-label="Why shop with us" className="border-b border-ink-900/10 bg-white">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-3 px-4 py-3 md:grid-cols-4">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-2.5">
            <Icon className="h-5 w-5 shrink-0 text-brand-600" />
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold sm:text-sm">{title}</span>
              <span className="hidden truncate text-xs text-ink-500 sm:block">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
