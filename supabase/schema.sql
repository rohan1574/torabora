-- Torabora (টোরাবোরা) — Supabase Database Schema
-- Supabase Dashboard → SQL Editor → New query → নিচের পুরো কোড পেস্ট করে "Run" দিন।

-- ১. ক্যাটাগরি টেবিল (parent_slug = NULL হলে Main Category, নাহলে Subcategory)
create table if not exists public.categories (
  slug text primary key,
  name text not null,
  emoji text not null default '🛍️',
  color text not null default '#F5EFE0',
  parent_slug text references public.categories(slug) on update cascade on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_categories_parent on public.categories(parent_slug);

-- ২. প্রোডাক্ট (ঘড়ি) টেবিল
create table if not exists public.products (
  slug text primary key,
  name text not null,
  category text not null references public.categories(slug) on update cascade on delete restrict,
  price integer not null check (price >= 0),
  old_price integer check (old_price is null or old_price >= 0),
  unit text not null default '১২ ইঞ্চি',
  emoji text not null default '🕰️',
  variant text not null default 'wall-minimal',
  dial_color text not null default '#171717',
  frame_color text not null default '#C59B27',
  hand_color text not null default '#F3D37A',
  bg text not null default 'linear-gradient(135deg,#262522,#0f0f0e)',
  image text,
  rating numeric(2,1) not null default 4.8,
  reviews integer not null default 0,
  stock boolean not null default true,
  featured boolean not null default false,
  best_seller boolean not null default false,
  warranty text not null default '১ বছরের মেশিন ওয়ারেন্টি',
  movement text not null default 'সাইলেন্ট সুইপ কোয়ার্টজ',
  material text not null default 'মেটাল ও গ্লাস',
  short_desc text not null default '',
  description jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_sort on public.products(sort_order, created_at desc);

-- ৩. অর্ডার টেবিল (সম্পূর্ণ প্রাইভেট — শুধু সার্ভার/অ্যাডমিন দেখতে পারবে)
create table if not exists public.orders (
  order_id text primary key,
  payment_method text not null default 'COD',
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  name text not null,
  phone text not null,
  address text not null,
  zone text not null check (zone in ('inside', 'outside')),
  note text not null default '',
  items jsonb not null default '[]'::jsonb,
  subtotal integer not null,
  coupon_code text,
  discount integer not null default 0,
  shipping integer not null,
  total integer not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_status on public.orders(status);

-- ৪. সাইট সেটিংস টেবিল (একটি রো, id = 1)
create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  name text not null,
  name_en text not null,
  url text not null,
  tagline text not null,
  description text not null,
  logo text not null default '',
  phone text not null,
  whatsapp text not null,
  email text not null,
  address text not null,
  delivery_inside integer not null default 70,
  delivery_outside integer not null default 130,
  free_delivery_min integer not null default 2500,
  facebook text not null default '#',
  youtube text not null default '#',
  instagram text not null default '#',
  updated_at timestamptz not null default now()
);

-- ৫. Permissions (grants) + Row Level Security (RLS)
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on table public.categories, public.products, public.orders, public.site_settings to service_role;
grant select on table public.categories, public.products, public.site_settings to anon, authenticated;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.site_settings enable row level security;

-- পাবলিক শুধু ক্যাটাগরি, প্রোডাক্ট ও সেটিংস পড়তে পারবে।
-- কোনো পাবলিক রাইট বা অর্ডার রিড নেই — সব রাইট ও অ্যাডমিন কাজ সার্ভারে service_role key দিয়ে হয়।
drop policy if exists "public_read_categories" on public.categories;
create policy "public_read_categories" on public.categories for select using (true);

drop policy if exists "public_read_products" on public.products;
create policy "public_read_products" on public.products for select using (true);

drop policy if exists "public_read_site_settings" on public.site_settings;
create policy "public_read_site_settings" on public.site_settings for select using (true);

-- ৬. ঘড়ির ছবি আপলোডের জন্য Storage Bucket (public read)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public_read_product_images" on storage.objects;
create policy "public_read_product_images" on storage.objects
  for select using (bucket_id = 'product-images');
