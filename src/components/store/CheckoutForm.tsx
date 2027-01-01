"use client";

import { Banknote, Loader2, Smartphone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { SafeImage } from "@/components/SafeImage";
import { FreeShippingBar } from "@/components/store/FreeShippingBar";
import { useCart } from "@/lib/cart-context";
import { INDIAN_STATES } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { saveLastOrder } from "@/lib/last-order";
import { computeShippingFee } from "@/lib/shipping";
import { useStoreSettings } from "@/lib/settings-context";
import { shippingSchema } from "@/lib/validation";
import type { PaymentMode, PublicOrder } from "@/types";

type FieldName = "fullName" | "phone" | "pincode" | "address" | "landmark" | "city" | "state";
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;

const FIELD_ORDER: FieldName[] = ["fullName", "phone", "pincode", "address", "landmark", "city", "state"];

const EMPTY: Values = { fullName: "", phone: "", pincode: "", address: "", landmark: "", city: "", state: "" };

function validateAll(values: Values): Errors {
  const result = shippingSchema.safeParse(values);
  if (result.success) return {};
  const errors: Errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as FieldName;
    errors[key] ??= issue.message;
  }
  return errors;
}

function Field({
  name,
  label,
  error,
  hint,
  children,
}: {
  name: FieldName;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`field-${name}`} className="label">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`error-${name}`} className="mt-1 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>
      )}
    </div>
  );
}

export function CheckoutForm() {
  const router = useRouter();
  const { items, hydrated, subtotal, clear } = useCart();
  const [values, setValues] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [serverErrors, setServerErrors] = useState<Errors>({});
  const settings = useStoreSettings();
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(settings.codEnabled ? "COD" : "UPI");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [placed, setPlaced] = useState(false);

  const shipping = computeShippingFee(subtotal, settings);
  const savings = items.reduce((sum, i) => sum + Math.max(0, i.mrp - i.unitPrice) * i.quantity, 0);
  const total = subtotal + shipping;
  const liveErrors = validateAll(values);

  const errorFor = (name: FieldName): string | undefined =>
    (touched[name] ? liveErrors[name] : undefined) ?? serverErrors[name];

  const inputProps = (name: FieldName) => ({
    id: `field-${name}`,
    name,
    value: values[name],
    "aria-invalid": errorFor(name) ? true : undefined,
    "aria-describedby": errorFor(name) ? `error-${name}` : undefined,
    className: `field ${errorFor(name) ? "field-error" : ""}`,
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
  });

  const setValue = (name: FieldName, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setServerErrors((e) => ({ ...e, [name]: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError("");

    const errors = validateAll(values);
    const firstInvalid = FIELD_ORDER.find((f) => errors[f]);
    if (firstInvalid) {
      setTouched(Object.fromEntries(FIELD_ORDER.map((f) => [f, true])));
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMode,
          shipping: values,
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: PublicOrder;
        error?: string;
        shippingErrors?: Errors;
      };

      if (res.status === 201 && data.order) {
        saveLastOrder(data.order);
        setPlaced(true);
        clear();
        router.push("/order-success");
        return;
      }
      if (data.shippingErrors) setServerErrors(data.shippingErrors);
      setFormError(data.error ?? "We couldn't place your order. Please try again.");
    } catch {
      setFormError("Network problem. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated || placed) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-ink-500">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
        <p className="text-xl font-bold">Your cart is empty</p>
        <Link href="/products" className="btn-primary">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className="card space-y-4 p-4 sm:p-5" aria-labelledby="ship-heading">
          <h2 id="ship-heading" className="text-lg font-bold">
            Delivery details
          </h2>
          <Field name="fullName" label="Full name" error={errorFor("fullName")}>
            <input {...inputProps("fullName")} autoComplete="name" onChange={(e) => setValue("fullName", e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="phone" label="Mobile number" error={errorFor("phone")} hint="10 digits, starting with 6-9">
              <input
                {...inputProps("phone")}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                autoComplete="tel-national"
                onChange={(e) => setValue("phone", e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            <Field name="pincode" label="PIN code" error={errorFor("pincode")}>
              <input
                {...inputProps("pincode")}
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                onChange={(e) => setValue("pincode", e.target.value.replace(/\D/g, ""))}
              />
            </Field>
          </div>
          <Field name="address" label="Address (house no., street, area)" error={errorFor("address")}>
            <textarea
              {...inputProps("address")}
              rows={3}
              autoComplete="street-address"
              onChange={(e) => setValue("address", e.target.value)}
            />
          </Field>
          <Field name="landmark" label="Landmark (optional)" error={errorFor("landmark")}>
            <input {...inputProps("landmark")} onChange={(e) => setValue("landmark", e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="city" label="City / Town" error={errorFor("city")}>
              <input {...inputProps("city")} autoComplete="address-level2" onChange={(e) => setValue("city", e.target.value)} />
            </Field>
            <Field name="state" label="State" error={errorFor("state")}>
              <select {...inputProps("state")} autoComplete="address-level1" onChange={(e) => setValue("state", e.target.value)}>
                <option value="">Select state</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </section>

        <fieldset className="card space-y-3 p-4 sm:p-5">
          <legend className="float-left mb-3 w-full text-lg font-bold">Payment</legend>
          {(
            [
              { mode: "COD", icon: Banknote, title: "Cash on Delivery", text: "Pay in cash when your order arrives." },
              { mode: "UPI", icon: Smartphone, title: "Prepaid UPI", text: "Pay now with any UPI app. You'll get a QR code after placing the order." },
            ] as const
          )
            .filter((o) => o.mode !== "COD" || settings.codEnabled)
            .map(({ mode, icon: Icon, title, text }) => (
            <label
              key={mode}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                paymentMode === mode ? "border-brand-600 bg-brand-50" : "border-ink-900/15"
              }`}
            >
              <input
                type="radio"
                name="paymentMode"
                value={mode}
                checked={paymentMode === mode}
                onChange={() => setPaymentMode(mode)}
                className="mt-1 h-4 w-4 accent-brand-600"
              />
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-ink-500">{text}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <aside className="card h-fit space-y-4 p-4 sm:p-5 lg:sticky lg:top-20" aria-label="Order summary">
        <h2 className="text-lg font-bold">Order summary</h2>
        <FreeShippingBar subtotal={subtotal} />
        <ul className="divide-y divide-ink-900/10">
          {items.map((item) => (
            <li key={item.key} className="flex gap-3 py-3">
              <SafeImage src={item.image} alt={item.title} className="h-16 w-16 rounded-xl object-cover" />
              <div className="min-w-0 flex-1 text-sm">
                <p className="line-clamp-2 font-medium">{item.title}</p>
                <p className="text-xs text-ink-500">
                  {[item.size && `Size ${item.size}`, item.color, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}
                </p>
              </div>
              <p className="text-sm font-semibold">{formatINR(item.unitPrice * item.quantity)}</p>
            </li>
          ))}
        </ul>
        {savings > 0 && (
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-center text-sm font-semibold text-brand-800">You save {formatINR(savings)} on this order!</p>
        )}
        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-500">Subtotal</dt>
            <dd>{formatINR(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-500">Delivery</dt>
            <dd>{shipping === 0 ? "FREE" : formatINR(shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-ink-900/10 pt-2 text-base font-bold">
            <dt>{paymentMode === "COD" ? "Pay on delivery" : "Total to pay"}</dt>
            <dd>{formatINR(total)}</dd>
          </div>
        </dl>

        {formError && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
            {formError}
          </p>
        )}

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? "Placing order..." : `Place order · ${formatINR(total)}`}
        </button>
        <p className="text-center text-xs text-ink-400">By placing the order you agree to our 7-day return policy.</p>
      </aside>
    </form>
  );
}
