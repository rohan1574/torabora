import { cookies } from "next/headers";
import {
  createSessionToken,
  getCookieOptions,
  isAdminPasswordConfigured,
  verifyPassword,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isAdminPasswordConfigured()) {
    return Response.json(
      { error: "সার্ভারে ADMIN_PASSWORD সেট করা হয়নি।" },
      { status: 503 },
    );
  }
  let body: { password?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "ভুল রিকোয়েস্ট" }, { status: 400 });
  }
  if (!verifyPassword(String(body.password ?? ""))) {
    return Response.json({ error: "পাসওয়ার্ড ভুল হয়েছে।" }, { status: 401 });
  }
  const jar = await cookies();
  jar.set({ ...getCookieOptions(), value: createSessionToken() });
  return Response.json({ ok: true });
}
