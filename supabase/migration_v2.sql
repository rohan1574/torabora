-- Torabora — Migration v2 (Reviews, Bundle Offers, Coupons, Banners + Order Coupon Columns)
-- Supabase Dashboard → SQL Editor → New query → পেস্ট করে Run দিন।
-- (আগের কোনো ডাটা মুছবে না!)

-- ১. orders টেবিলে কুপন ও ডিসকাউন্ট কলাম যোগ (থাকলে স্কিপ করবে)
alter table public.orders
  add column if not exists coupon_code text,
  add column if not exists discount integer not null default 0;

-- ২. Reviews টেবিল
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null references public.products(slug) on update cascade on delete cascade,
  customer_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_reviews_product on public.reviews(product_slug, approved, created_at desc);

-- ৩. Bundle Offers টেবিল
create table if not exists public.bundles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  product_slugs jsonb not null default '[]'::jsonb,
  bundle_price integer not null check (bundle_price >= 0),
  regular_price integer not null check (regular_price >= 0),
  image text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ৪. Coupons টেবিল
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  min_order integer not null default 0,
  max_uses integer,
  used_count integer not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ৫. Banners (Hero Slider) টেবিল
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  badge text not null default '',
  title text not null,
  subtitle text not null default '',
  cta_text text not null default 'এখনই দেখুন',
  cta_href text not null default '/shop',
  bg text not null default 'linear-gradient(125deg,#121211 0%,#262118 55%,#7c5d18 100%)',
  image text,
  variant text not null default 'wall-roman',
  dial_color text not null default '#14241C',
  frame_color text not null default '#D4AF37',
  hand_color text not null default '#F6E08D',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ৬. Permissions (grants) + RLS
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on table public.reviews, public.bundles, public.coupons, public.banners to service_role;
grant all privileges on table public.categories, public.products, public.orders, public.site_settings to service_role;
grant select on table public.reviews, public.bundles, public.banners to anon, authenticated;

alter table public.reviews enable row level security;
alter table public.bundles enable row level security;
alter table public.coupons enable row level security;
alter table public.banners enable row level security;

drop policy if exists "public_read_approved_reviews" on public.reviews;
create policy "public_read_approved_reviews" on public.reviews for select using (approved = true);

drop policy if exists "public_read_active_bundles" on public.bundles;
create policy "public_read_active_bundles" on public.bundles for select using (active = true);

drop policy if exists "public_read_active_banners" on public.banners;
create policy "public_read_active_banners" on public.banners for select using (active = true);

notify pgrst, 'reload schema';
