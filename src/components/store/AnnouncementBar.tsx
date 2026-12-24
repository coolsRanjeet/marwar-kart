import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatINR } from "@/lib/format";

export function AnnouncementBar() {
  return (
    <div className="bg-ink-900 px-4 py-2 text-center text-xs font-medium text-sand-100 sm:text-sm">
      Free Delivery on orders above {formatINR(FREE_SHIPPING_THRESHOLD)}
      <span className="mx-2 text-gold-400" aria-hidden>
        |
      </span>
      Cash on Delivery Available
    </div>
  );
}
