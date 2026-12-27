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
      { error: "ADMIN_PASSWORD is not configured on the server." },
      { status: 503 },
    );
  }
  let body: { password?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!verifyPassword(String(body.password ?? ""))) {
    return Response.json({ error: "Incorrect password." }, { status: 401 });
  }
  const jar = await cookies();
  jar.set({ ...getCookieOptions(), value: createSessionToken() });
  return Response.json({ ok: true });
}
