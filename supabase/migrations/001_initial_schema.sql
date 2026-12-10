-- AUTO CAR DZ — Initial Database Schema & Row Level Security
-- Execute this migration in your Supabase SQL Editor or via Supabase CLI.

-- Enable pgcrypto / uuid extensions
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. PROFILES TABLE (Admin role management backed by Supabase Auth)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'viewer' check (role in ('admin', 'viewer')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper function to check whether the authenticated user is an administrator
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Automatically create a profile row when a new auth.users entry is created
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, coalesce(new.email, ''), 'viewer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Profiles RLS policies
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 2. VEHICLES TABLE
-- ============================================================================
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  year integer not null check (year >= 1950 and year <= 2100),
  price numeric(14, 0) not null check (price >= 0),
  previous_price numeric(14, 0) check (previous_price is null or previous_price >= 0),
  is_negotiable boolean not null default false,
  mileage integer not null default 0 check (mileage >= 0),
  engine text not null default '',
  fuel_type text not null check (fuel_type in ('essence', 'diesel', 'hybrid', 'electric', 'gpl')),
  transmission text not null check (transmission in ('automatic', 'manual')),
  color text not null default '',
  horsepower integer check (horsepower is null or horsepower >= 0),
  doors integer check (doors is null or doors between 2 and 6),
  seats integer check (seats is null or seats between 1 and 12),
  condition text not null check (condition in ('new', 'used', 'certified')),
  internal_reference text default '',
  description_ar text not null default '',
  description_fr text not null default '',
  featured boolean not null default false,
  availability_status text not null default 'available' check (availability_status in ('available', 'reserved', 'sold')),
  publication_status text not null default 'draft' check (publication_status in ('published', 'draft')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_vehicles_publication on public.vehicles (publication_status);
create index if not exists idx_vehicles_availability on public.vehicles (availability_status);
create index if not exists idx_vehicles_featured on public.vehicles (featured) where publication_status = 'published';
create index if not exists idx_vehicles_brand on public.vehicles (brand);
create index if not exists idx_vehicles_year on public.vehicles (year desc);
create index if not exists idx_vehicles_price on public.vehicles (price);
create index if not exists idx_vehicles_created_at on public.vehicles (created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_vehicles_updated_at on public.vehicles;
create trigger trg_vehicles_updated_at
  before update on public.vehicles
  for each row execute procedure public.set_updated_at();

alter table public.vehicles enable row level security;

-- Public can ONLY read published vehicles; admins can read all
drop policy if exists "Public can view published vehicles" on public.vehicles;
create policy "Public can view published vehicles"
  on public.vehicles for select
  using (publication_status = 'published' or public.is_admin());

drop policy if exists "Admins can insert vehicles" on public.vehicles;
create policy "Admins can insert vehicles"
  on public.vehicles for insert
  with check (public.is_admin());

drop policy if exists "Admins can update vehicles" on public.vehicles;
create policy "Admins can update vehicles"
  on public.vehicles for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete vehicles" on public.vehicles;
create policy "Admins can delete vehicles"
  on public.vehicles for delete
  using (public.is_admin());

-- ============================================================================
-- 3. VEHICLE IMAGES TABLE
-- ============================================================================
create table if not exists public.vehicle_images (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  image_url text not null,
  storage_path text default '',
  is_primary boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_vehicle_images_vehicle_id on public.vehicle_images (vehicle_id, display_order);

alter table public.vehicle_images enable row level security;

drop policy if exists "Public can view images of published vehicles" on public.vehicle_images;
create policy "Public can view images of published vehicles"
  on public.vehicle_images for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.vehicles v
      where v.id = vehicle_id and v.publication_status = 'published'
    )
  );

drop policy if exists "Admins can manage vehicle images" on public.vehicle_images;
create policy "Admins can manage vehicle images"
  on public.vehicle_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 4. WEBSITE SETTINGS TABLE
-- ============================================================================
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text unique not null,
  setting_value text not null default '',
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists idx_website_settings_key on public.website_settings (setting_key);

drop trigger if exists trg_website_settings_updated_at on public.website_settings;
create trigger trg_website_settings_updated_at
  before update on public.website_settings
  for each row execute procedure public.set_updated_at();

alter table public.website_settings enable row level security;

drop policy if exists "Public can view public settings" on public.website_settings;
create policy "Public can view public settings"
  on public.website_settings for select
  using (is_public = true or public.is_admin());

drop policy if exists "Admins can insert settings" on public.website_settings;
create policy "Admins can insert settings"
  on public.website_settings for insert
  with check (public.is_admin());

drop policy if exists "Admins can update settings" on public.website_settings;
create policy "Admins can update settings"
  on public.website_settings for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete settings" on public.website_settings;
create policy "Admins can delete settings"
  on public.website_settings for delete
  using (public.is_admin());

-- ============================================================================
-- 5. SUPABASE STORAGE BUCKET & POLICIES
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('vehicle-images', 'vehicle-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('brand-assets', 'brand-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read vehicle-images" on storage.objects;
create policy "Public read vehicle-images"
  on storage.objects for select
  using (bucket_id in ('vehicle-images', 'brand-assets'));

drop policy if exists "Admin upload vehicle-images" on storage.objects;
create policy "Admin upload vehicle-images"
  on storage.objects for insert
  with check (bucket_id in ('vehicle-images', 'brand-assets') and public.is_admin());

drop policy if exists "Admin update vehicle-images" on storage.objects;
create policy "Admin update vehicle-images"
  on storage.objects for update
  using (bucket_id in ('vehicle-images', 'brand-assets') and public.is_admin());

drop policy if exists "Admin delete vehicle-images" on storage.objects;
create policy "Admin delete vehicle-images"
  on storage.objects for delete
  using (bucket_id in ('vehicle-images', 'brand-assets') and public.is_admin());
