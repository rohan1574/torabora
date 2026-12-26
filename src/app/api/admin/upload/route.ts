import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin, STORAGE_BUCKET } from "@/lib/supabase";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase সেটআপ করা হয়নি।" }, { status: 503 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "ফাইল পাওয়া যায়নি।" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "সঠিক ইমেজ ফাইল দিন।" }, { status: 400 });
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return Response.json({ error: "শুধু JPG, PNG, WebP বা AVIF ছবি আপলোড করুন।" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "ছবির সাইজ ৫ MB-এর কম হতে হবে।" }, { status: 400 });
  }

  const path = `clocks/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await sb.storage.from(STORAGE_BUCKET).upload(path, buffer, {
    contentType: file.type,
    upsert: false,
    cacheControl: "31536000",
  });
  if (error) {
    return Response.json({ error: `আপলোড ব্যর্থ: ${error.message}` }, { status: 500 });
  }

  const { data } = sb.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return Response.json({ url: data.publicUrl, path });
}
