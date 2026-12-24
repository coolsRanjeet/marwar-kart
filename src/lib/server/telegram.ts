import "server-only";

import { formatINR } from "@/lib/format";
import type { AdminOrder } from "@/types";

function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function buildTelegramMessage(order: AdminOrder): string {
  const s = order.shipping;
  const lines: string[] = [
    `🛒 <b>New Order ${esc(order.id)}</b>`,
    `💳 Payment: <b>${order.paymentMode}</b>${order.paymentMode === "COD" ? " (collect on delivery)" : " (verify UPI payment)"}`,
    `💰 Total: <b>${formatINR(order.total)}</b>` +
      (order.shippingFee > 0 ? ` (incl. ${formatINR(order.shippingFee)} shipping)` : " (free shipping)"),
    "",
    "👤 <b>Customer</b>",
    esc(s.fullName),
    `📞 ${esc(s.phone)}`,
    `📍 ${esc(s.address)}`,
    `${esc(s.city)}, ${esc(s.state)} - <b>${esc(s.pincode)}</b>`,
    `Landmark: ${s.landmark ? esc(s.landmark) : "-"}`,
    "",
    "📦 <b>Items</b>",
  ];

  order.items.forEach((item, i) => {
    const variant = [item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`]
      .filter(Boolean)
      .join(", ");
    lines.push(
      `${i + 1}. ${esc(item.title)}${variant ? ` (${esc(variant)})` : ""} x ${item.quantity} = ${formatINR(item.unitPrice * item.quantity)}`,
    );
  });

  lines.push("", "🔒 <b>Admin only</b>");
  order.items.forEach((item, i) => {
    lines.push(
      `${i + 1}. Source: ${esc(item.sourceUrl)}`,
      `   Cost: ${formatINR(item.meeshoCost)} x ${item.quantity} | Profit: ${formatINR(item.profitPerUnit * item.quantity)}`,
    );
  });
  lines.push(`<b>Net profit: ${formatINR(order.netProfit)}</b>`);

  const text = lines.join("\n");
  return text.length > 4000 ? `${text.slice(0, 3990)}\n…` : text;
}

/** Returns true if the alert was delivered. Never throws. */
export async function sendTelegramAlert(order: AdminOrder): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  const message = buildTelegramMessage(order);

  if (!token || !chatId) {
    console.info(
      `[telegram] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not set. Order alert logged instead:\n${message.replace(/<\/?[^>]+>/g, "")}`,
    );
    return false;
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      // Never log the URL: it contains the bot token.
      console.error(`[telegram] sendMessage failed with HTTP ${res.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[telegram] sendMessage error:", error instanceof Error ? error.message : "unknown");
    return false;
  }
}
