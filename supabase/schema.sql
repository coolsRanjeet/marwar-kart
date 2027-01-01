-- Marwar Kart: Supabase / PostgreSQL schema
-- Run in the Supabase SQL editor (or `psql`) on a fresh project.
--
-- Security model
--   * `products` and `orders` hold private supplier data (Meesho URL, cost, margin, profit).
--     RLS is on and NO policy is granted to anon/authenticated, so they are unreachable from the browser.
--   * Customers read the catalogue through the `public_products` view, which exposes only
--     customer-safe columns (it mirrors the PublicProduct TypeScript type).
--   * Your server code (API routes, server components) uses the SERVICE ROLE key, which bypasses RLS.
--     Never expose that key to the browser or prefix it with NEXT_PUBLIC_.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- enums
do $$ begin
  create type margin_type as enum ('fixed', 'percentage');
exception when duplicate_object then null; end $$;

do $$ begin
  create type product_category as enum ('Footwear', 'Ethnic Wear', 'Home & Kitchen', 'Accessories');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_mode as enum ('COD', 'UPI');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum ('New', 'Ordered on Meesho', 'Shipped', 'Delivered', 'RTO/Cancelled');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------- products (AdminProduct)
create table if not exists public.products (
  id              text primary key default ('p-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  slug            text not null unique,
  title           text not null check (char_length(title) between 3 and 120),
  description     text not null default '',
  category        product_category not null,
  images          text[] not null default '{}',
  sizes           text[] not null default '{}',
  colors          text[] not null default '{}',
  highlights      text[] not null default '{}',
  specs           jsonb not null default '[]'::jsonb,     -- [{"label": "...", "value": "..."}]
  rating          numeric(2, 1) check (rating between 0 and 5),
  sold_out_options text[] not null default '{}',          -- sizes/colors currently sold out

  -- private supplier data
  source_url      text not null,
  meesho_product_id text,
  meesho_cost     integer not null check (meesho_cost > 0),
  margin_type     margin_type not null default 'fixed',
  margin_value    numeric(10, 2) not null default 0 check (margin_value >= 0),
  profit_per_unit integer not null,

  -- public pricing
  selling_price   integer not null check (selling_price > 0),
  mrp             integer not null check (mrp >= selling_price),
  mrp_is_manual   boolean not null default false,

  in_stock        boolean not null default true,
  is_trending     boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Duplicate protection for the importer: one row per Meesho product id.
-- (Source URLs are matched in application code, so an admin can still duplicate a product.)
create unique index if not exists products_meesho_id_key on public.products (meesho_product_id) where meesho_product_id is not null;
create index if not exists products_source_url_idx on public.products (lower(source_url));

create index if not exists products_category_idx on public.products (category);
create index if not exists products_trending_idx on public.products (is_trending) where is_trending;

create or replace function public.set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end $$ language plpgsql;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- orders (AdminOrder)
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id              text primary key default ('MK-' || nextval('public.order_number_seq')),
  created_at      timestamptz not null default now(),
  payment_mode    payment_mode not null,
  status          order_status not null default 'New',

  customer_name   text not null,
  phone           text not null check (phone ~ '^[6-9][0-9]{9}$'),
  address         text not null,
  landmark        text not null default '',
  city            text not null,
  state           text not null,
  pincode         text not null check (pincode ~ '^[1-9][0-9]{5}$'),

  subtotal        integer not null check (subtotal >= 0),
  shipping_fee    integer not null check (shipping_fee >= 0),
  total           integer not null check (total >= 0),
  net_profit      integer not null
);

create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_idx on public.orders (created_at desc);

create table if not exists public.order_items (
  id              bigint generated always as identity primary key,
  order_id        text not null references public.orders (id) on delete cascade,
  product_id      text references public.products (id) on delete set null,
  slug            text not null,
  title           text not null,
  image           text not null default '',
  size            text,
  color           text,
  quantity        integer not null check (quantity between 1 and 10),
  unit_price      integer not null,
  -- snapshot of supplier data at order time so later edits don't rewrite history
  source_url      text not null,
  meesho_cost     integer not null,
  profit_per_unit integer not null
);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- ---------------------------------------------------------------- store settings (single row)
create table if not exists public.store_settings (
  id                      integer primary key check (id = 1),
  markup_type             margin_type not null default 'percentage',
  markup_value            numeric(10, 2) not null default 30 check (markup_value >= 0),
  cod_enabled             boolean not null default true,
  free_shipping_threshold integer not null default 499 check (free_shipping_threshold >= 0),
  shipping_fee            integer not null default 49 check (shipping_fee >= 0),
  updated_at              timestamptz not null default now()
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------- row level security
alter table public.store_settings enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

revoke all on public.products, public.orders, public.order_items, public.store_settings from anon, authenticated;
-- (No policies are created on purpose: only the service role can touch these tables.)

-- ---------------------------------------------------------------- public catalogue view (PublicProduct)
-- A view runs with its owner's rights, so anon can read these columns without any access to the table itself.
drop view if exists public.public_products;
create view public.public_products as
  select
    id,
    slug,
    title,
    description,
    category,
    images,
    sizes,
    colors,
    highlights,
    specs,
    rating,
    sold_out_options as "soldOutOptions",
    selling_price    as "sellingPrice",
    mrp,
    in_stock         as "inStock",
    is_trending      as "isTrending",
    created_at       as "createdAt"
  from public.products;

grant select on public.public_products to anon, authenticated;

-- ---------------------------------------------------------------- upgrading an existing database
-- If you ran the first version of this file, run these once, then re-run the view and settings sections above.
alter table public.products add column if not exists highlights text[] not null default '{}';
alter table public.products add column if not exists specs jsonb not null default '[]'::jsonb;
alter table public.products add column if not exists rating numeric(2, 1) check (rating between 0 and 5);
alter table public.products add column if not exists sold_out_options text[] not null default '{}';
alter table public.products add column if not exists meesho_product_id text;
