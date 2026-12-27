import { formatPrice, toBnDigits } from "./format";
import type { OrderLine } from "./types";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

type TelegramOrderPayload = {
  orderId: string;
  name: string;
  phone: string;
  address: string;
  zone: "inside" | "outside";
  note: string;
  items: OrderLine[];
  subtotal: number;
  couponCode?: string | null;
  discount?: number;
  shipping: number;
  total: number;
  siteUrl: string;
  shopName: string;
};

/**
 * Telegram বটে নতুন অর্ডারের ইনস্ট্যান্ট মেসেজ পাঠায়।
 * একাধিক Chat ID দিতে হলে TELEGRAM_CHAT_ID-এ কমা দিয়ে লিখুন: 111111,222222
 */
export async function sendTelegramOrderAlert(order: TelegramOrderPayload): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatIdsRaw = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatIdsRaw) return;

  const chatIds = chatIdsRaw
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  if (!chatIds.length) return;

  const cleanUrl = order.siteUrl.replace(/\/$/, "");
  const itemText = order.items
    .map((i) => `• ${escapeHtml(i.name)} × ${toBnDigits(i.qty)} = ${formatPrice(i.price * i.qty)}`)
    .join("\n");

  const lines = [
    `🔔 <b>New Order Received! (${escapeHtml(order.shopName)})</b>`,
    ``,
    `🆔 Order ID: <code>${escapeHtml(order.orderId)}</code>`,
    `👤 Name: ${escapeHtml(order.name)}`,
    `📞 Phone: <code>${escapeHtml(order.phone)}</code>`,
    `📍 Address: ${escapeHtml(order.address)}`,
    `🚚 Zone: ${order.zone === "inside" ? "Inside Dhaka" : "Outside Dhaka"}`,
    order.note ? `📝 Note: ${escapeHtml(order.note)}` : "",
    ``,
    `🛍️ <b>Items:</b>`,
    itemText,
    ``,
    order.discount && order.discount > 0
      ? `🏷️ Coupon (${escapeHtml(order.couponCode ?? "")}): −${formatPrice(order.discount)}`
      : "",
    `Delivery: ${order.shipping === 0 ? "Free" : formatPrice(order.shipping)}`,
    `💰 <b>Total: ${formatPrice(order.total)} (Cash on Delivery)</b>`,
    ``,
    `⚙️ Admin Panel: ${cleanUrl}/admin`,
  ].filter(Boolean);

  const text = lines.join("\n");
  const endpoint = `https://api.telegram.org/bot${token}/sendMessage`;

  await Promise.allSettled(
    chatIds.map(async (chatId) => {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        console.error(`Telegram sendMessage failed for ${chatId}:`, await res.text());
      }
    }),
  );
}
