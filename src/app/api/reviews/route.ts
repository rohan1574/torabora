import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(request: Request) {
  const sb = getSupabaseAdmin();
  if (!sb) {
    return Response.json({ error: "Database is not configured yet." }, { status: 503 });
  }

  let body: { productSlug?: string; customerName?: string; rating?: number; comment?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const productSlug = body.productSlug?.trim() ?? "";
  const customerName = body.customerName?.trim() ?? "";
  const comment = body.comment?.trim() ?? "";
  const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

  if (!productSlug || !customerName || !comment) {
    return Response.json({ error: "Please enter your name and review." }, { status: 400 });
  }

  const { error } = await sb.from("reviews").insert({
    product_slug: productSlug,
    customer_name: customerName.slice(0, 80),
    rating,
    comment: comment.slice(0, 800),
    approved: false,
  });

  if (error) {
    return Response.json({ error: "Could not submit review. Please try again." }, { status: 500 });
  }

  return Response.json({
    ok: true,
    message: "Thank you! Your review will appear once approved by our team.",
  });
}
