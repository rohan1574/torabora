-- Torabora — Migration v3 (Main Categories + Subcategories)
-- Supabase Dashboard → SQL Editor → New query → পেস্ট করে Run দিন।
-- (আপনার কোনো প্রোডাক্ট বা অর্ডার মুছবে না!)

-- ১. categories টেবিলে parent_slug কলাম যোগ (NULL = Main Category, value = Subcategory)
alter table public.categories
  add column if not exists parent_slug text references public.categories(slug) on update cascade on delete set null;

create index if not exists idx_categories_parent on public.categories(parent_slug);

-- ২. ৫টি Main Category যোগ করুন
insert into public.categories (slug, name, emoji, color, sort_order, parent_slug)
values
  ('fashion', 'Fashion', '👕', '#F5EBF0', 1, null),
  ('electronics', 'Electronics', '💻', '#E8EFF8', 2, null),
  ('gadgets', 'Gadgets', '🎧', '#ECEAF8', 3, null),
  ('dry-foods', 'Dry Foods', '🥜', '#F6EFE2', 4, null),
  ('home-decor', 'Home Decor', '🏠', '#EAF2EC', 5, null)
on conflict (slug) do update
  set name = excluded.name,
      parent_slug = null,
      sort_order = excluded.sort_order;

-- ৩. আগের ঘড়ির ক্যাটাগরিগুলোকে নিরাপদে Home Decor-এর Subcategory হিসেবে সেট করুন
update public.categories
set parent_slug = 'home-decor'
where slug in (
  'wall-clock',
  'wooden-clock',
  'table-clock',
  'alarm-clock',
  'digital-clock',
  'vintage-clock',
  'luxury-clock',
  'islamic-clock'
);

notify pgrst, 'reload schema';
