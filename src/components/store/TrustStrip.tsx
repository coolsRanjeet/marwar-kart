import { Banknote, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const ITEMS = [
  { icon: Banknote, title: "COD Available", text: "Pay when it arrives" },
  { icon: RotateCcw, title: "Easy 7-Day Returns", text: "No-fuss exchanges" },
  { icon: Truck, title: "Pan-India Delivery", text: "Free above ₹499" },
  { icon: ShieldCheck, title: "Quality Checked", text: "Inspected before dispatch" },
];

export function TrustStrip() {
  return (
    <section aria-label="Why shop with us" className="border-y border-ink-900/10 bg-sand-100">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-6 md:grid-cols-4">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-600 shadow-sm">
              <Icon className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold">{title}</span>
              <span className="block text-xs text-ink-500">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
