"use client";

import { Check, Copy, Loader2, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/config";
import { copyText } from "@/lib/clipboard";
import { formatINR } from "@/lib/format";
import { loadLastOrder } from "@/lib/last-order";
import { buildWhatsAppUrl, openExternal, orderWhatsAppText } from "@/lib/whatsapp";
import type { PublicOrder } from "@/types";

function UpiPayment({ order }: { order: PublicOrder }) {
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);

  const upiLink = SITE.upiId
    ? `upi://pay?pa=${encodeURIComponent(SITE.upiId)}&pn=${encodeURIComponent(SITE.upiPayeeName)}&am=${order.total}&cu=INR&tn=${encodeURIComponent(`Order ${order.id}`)}`
    : "";

  useEffect(() => {
    if (!upiLink) return;
    let cancelled = false;
    import("qrcode")
      .then((QRCode) => QRCode.toDataURL(upiLink, { margin: 1, width: 240 }))
      .then((url) => {
        if (!cancelled) setQr(url);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [upiLink]);

  if (!SITE.upiId) {
    return (
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        UPI payment details are not configured yet. Please message us on WhatsApp and we&apos;ll share them.
      </p>
    );
  }

  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50 p-4 text-center">
      <p className="text-sm font-semibold">Pay {formatINR(order.total)} to confirm your order</p>
      {qr ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qr} alt={`UPI QR code to pay ${formatINR(order.total)}`} width={192} height={192} className="mx-auto mt-3 rounded-lg bg-white p-2" />
      ) : (
        <Loader2 className="mx-auto mt-6 h-6 w-6 animate-spin text-ink-400" aria-label="Generating QR code" />
      )}
      <p className="mt-3 text-sm">
        UPI ID: <span className="font-mono font-semibold">{SITE.upiId}</span>
        <button
          type="button"
          className="ml-2 inline-flex items-center gap-1 text-xs text-brand-700 underline"
          onClick={async () => {
            setCopied(await copyText(SITE.upiId));
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </p>
      <p className="mt-1 text-xs text-ink-500">Add &ldquo;{order.id}&rdquo; in the payment note.</p>
      <a href={upiLink} className="btn-primary mt-3 w-full md:hidden">
        Pay with UPI app
      </a>
    </div>
  );
}

export function OrderSuccess() {
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setOrder(loadLastOrder());
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-400" aria-label="Loading" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
        <p className="font-display text-xl font-bold">No recent order found</p>
        <Link href="/products" className="btn-primary">
          Continue shopping
        </Link>
      </div>
    );
  }

  const steps =
    order.paymentMode === "UPI"
      ? ["Pay using the QR code below.", "We confirm your payment and order with our supplier.", "Your parcel is dispatched and you get tracking details on WhatsApp.", "Delivery in 3-9 days."]
      : ["We call or WhatsApp you to confirm the order.", "Your parcel is packed and dispatched in 1-2 business days.", "You get tracking details on WhatsApp.", `Pay ${formatINR(order.total)} in cash on delivery.`];

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
          <Check className="h-7 w-7" />
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold">Order placed!</h1>
        <p className="mt-1 text-ink-500">Thank you, {order.shipping.fullName.split(" ")[0]}.</p>
        <p className="mt-3 inline-block rounded-lg bg-white px-4 py-2 text-sm shadow-sm">
          Order ID <span className="ml-1 font-mono text-base font-bold">{order.id}</span>
        </p>
      </div>

      {order.paymentMode === "UPI" && <UpiPayment order={order} />}

      <section className="card p-4">
        <h2 className="font-semibold">What happens next</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-ink-600">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section className="card p-4 text-sm">
        <h2 className="font-semibold">Summary</h2>
        <ul className="mt-2 space-y-1">
          {order.items.map((i) => (
            <li key={`${i.productId}-${i.size}-${i.color}`} className="flex justify-between gap-3">
              <span>
                {i.title} {[i.size, i.color].filter(Boolean).length > 0 && `(${[i.size, i.color].filter(Boolean).join(", ")})`} × {i.quantity}
              </span>
              <span className="font-medium">{formatINR(i.unitPrice * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-ink-900/10 pt-2 font-bold">
          <span>{order.paymentMode === "COD" ? "Pay on delivery" : "Total"}</span>
          <span>{formatINR(order.total)}</span>
        </div>
        <p className="mt-3 text-ink-500">
          Delivering to {order.shipping.address}, {order.shipping.city}, {order.shipping.state} - {order.shipping.pincode}
        </p>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          className="btn-whatsapp"
          onClick={() =>
            openExternal(
              buildWhatsAppUrl(orderWhatsAppText({ orderId: order.id, total: order.total, paymentMode: order.paymentMode })),
            )
          }
        >
          <MessageCircle className="h-5 w-5" /> Order on WhatsApp
        </button>
        <Link href="/products" className="btn-outline">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
