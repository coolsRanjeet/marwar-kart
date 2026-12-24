/** Indian digit grouping (12,34,567) without depending on ICU, so server and client always match. */
export function formatINR(amount: number): string {
  const negative = amount < 0;
  const digits = Math.round(Math.abs(amount)).toString();
  let result: string;
  if (digits.length <= 3) {
    result = digits;
  } else {
    const last3 = digits.slice(-3);
    const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    result = `${rest},${last3}`;
  }
  return `${negative ? "-" : ""}₹${result}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatAddress(s: {
  fullName: string;
  phone: string;
  address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}): string {
  return [
    s.fullName,
    `Phone: ${s.phone}`,
    s.address,
    s.landmark ? `Landmark: ${s.landmark}` : "",
    `${s.city}, ${s.state} - ${s.pincode}`,
  ]
    .filter(Boolean)
    .join("\n");
}
