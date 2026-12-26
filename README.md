# Torabora (টোরাবোরা) — Clock Store + No-Code Admin Panel

প্রিমিয়াম ঘড়ির ই-কমার্স ওয়েবসাইট (ক্যাশ অন ডেলিভারি + WhatsApp অর্ডার + কোড ছাড়াই `/admin` প্যানেল)।  
**Vercel + Supabase (ফ্রি টিয়ার)**-এর জন্য তৈরি — শুধু আপনার কেনা ডোমেইন কানেক্ট করলেই লাইভ!

## `/admin` প্যানেলে কোড ছাড়াই যা করা যাবে

- **ক্যাটাগরি:** নতুন ক্যাটাগরি যোগ, এডিট (নাম, ইমোজি, রং, ক্রম) ও ডিলিট
- **ঘড়ি (প্রোডাক্ট):** নতুন ঘড়ি যোগ, ছবি আপলোড (Supabase Storage), দাম/ছাড়/স্টক/বিবরণ এডিট ও ডিলিট
- **অর্ডার:** সব ক্যাশ অন ডেলিভারি অর্ডার দেখা, স্ট্যাটাস আপডেট (`পেন্ডিং`, `কনফার্মড`, `শিপড`, `ডেলিভারড`, `ক্যান্সেলড`), এক ক্লিকে কল ও WhatsApp কনফার্মেশন
- **সেটিংস:** শপের নাম, ফোন, WhatsApp, ইমেইল, ঠিকানা, ঢাকার ভিতরে/বাইরে ডেলিভারি চার্জ, ফ্রি ডেলিভারি লিমিট ও সোশ্যাল লিংক পরিবর্তন

---

## ফ্রি সেটআপ গাইড (Supabase + Vercel + Domain)

### ১. Supabase (ফ্রি) সেটআপ
1. [supabase.com](https://supabase.com)-এ ফ্রি অ্যাকাউন্ট খুলে একটি নতুন প্রজেক্ট তৈরি করুন।
2. **SQL Editor → New query**-তে গিয়ে `supabase/schema.sql` ফাইলের পুরো কোড পেস্ট করে **Run** দিন।  
   *(এটি `categories`, `products`, `orders`, `site_settings` টেবিল এবং ছবি আপলোডের জন্য `product-images` bucket তৈরি করে দেবে।)*
3. **Project Settings → API** থেকে এই ২টি মান কপি করুন:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` key *(secret! কখনো পাবলিক/ফ্রন্টএন্ডে শেয়ার করবেন না)* → `SUPABASE_SERVICE_ROLE_KEY`

### ২. লোকালি চালাতে চাইলে
`.env.example` কপি করে `.env.local` নাম দিন এবং নিচের ৩টি মান বসান:
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
ADMIN_PASSWORD=your-strong-admin-password
```
তারপর চালান:
```bash
npm run dev
```

### ৩. Vercel-এ ডিপ্লয় ও ডোমেইন কানেক্ট
1. প্রজেক্টটি GitHub-এ পুশ করুন।
2. [vercel.com](https://vercel.com)-এ গিয়ে GitHub রিপোজিটরি ইমপোর্ট করুন।
3. **Environment Variables**-এ নিচের ৩টি যোগ করুন:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD`
4. **Deploy** চাপুন।
5. Vercel **Settings → Domains**-এ গিয়ে আপনার কেনা ডোমেইন যোগ করুন এবং দেখানো DNS রেকর্ড আপনার ডোমেইন প্রোভাইডারে বসিয়ে দিন।

### ৪. প্রথমবার ডাটা ইমপোর্ট
1. আপনার সাইটের `/admin` ঠিকানায় গিয়ে `ADMIN_PASSWORD` দিয়ে লগইন করুন।
2. **"ডিফল্ট ডাটা ইমপোর্ট করুন"** বাটনে ১ বার ক্লিক করুন — ডিফল্ট ৮টি ক্যাটাগরি, ১৬টি ঘড়ি ও সেটিংস ডাটাবেসে সেভ হয়ে যাবে।
3. এরপর থেকে আপনি বা আপনার ক্লায়েন্ট কোড না ছুঁয়েই সবকিছু পরিবর্তন করতে পারবেন!

---

## কমান্ড

```bash
npm run dev     # ডেভেলপমেন্ট সার্ভার
npm run build   # প্রোডাকশন বিল্ড
npm run lint    # ESLint চেক
```
