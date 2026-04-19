# DQMART OMI — Website Katalog Produk
Pure HTML + CSS + JS · Supabase Backend · Vercel Hosting

## Cara kerja routing (tanpa vercel.json rewrites)
Vercel otomatis serve `folder/index.html` untuk URL `/folder/`
- `/` → `index.html`
- `/login/` → `login/index.html`
- `/register/` → `register/index.html`
- `/produk/` → `produk/index.html`
- `/artikel/` → `artikel/index.html`
- `/admin/` → `admin/index.html`
- `/admin/products/` → `admin/products/index.html`
- `/admin/articles/` → `admin/articles/index.html`
- `/admin/users/` → `admin/users/index.html`

## Setup (3 langkah)

### 1. Isi kredensial Supabase
Edit `assets/js/supabase.js`:
```js
export const SUPABASE_URL      = 'https://xxxx.supabase.co'
export const SUPABASE_ANON_KEY = 'your-anon-key'
```

### 2. Jalankan SQL di Supabase
Buka Supabase Dashboard → SQL Editor → jalankan:

```sql
-- Profiles
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  name text, email text unique,
  role text default 'user' check (role in ('admin','user')),
  is_active boolean default true,
  created_at timestamptz default now()
);
alter table profiles enable row level security;
create policy "Public read" on profiles for select using (true);
create policy "Admin all" on profiles for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create or replace function handle_new_user() returns trigger as $$
begin
  insert into profiles (id, name, email) values (new.id, new.raw_user_meta_data->>'name', new.email);
  return new;
end;
$$ language plpgsql security definer;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Categories
create table categories (
  id uuid default gen_random_uuid() primary key,
  name text not null, slug text unique not null,
  type text check (type in ('product','article')),
  is_active boolean default true, created_at timestamptz default now()
);
alter table categories enable row level security;
create policy "Public read" on categories for select using (true);
create policy "Admin write" on categories for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Products
create table products (
  id uuid default gen_random_uuid() primary key,
  category_id uuid references categories(id) on delete set null,
  name text not null, slug text unique not null,
  description text, price decimal(15,2) default 0,
  price_reseller decimal(15,2), stock int default 0,
  unit text default 'pcs', image text, sku text unique,
  is_active boolean default true, created_at timestamptz default now()
);
alter table products enable row level security;
create policy "Public read" on products for select using (true);
create policy "Admin write" on products for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Articles
create table articles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  title text not null, slug text unique not null,
  body text, thumbnail text, excerpt text,
  status text default 'draft' check (status in ('draft','published')),
  published_at timestamptz, created_at timestamptz default now()
);
alter table articles enable row level security;
create policy "Public read" on articles for select using (status = 'published');
create policy "Admin all" on articles for all using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Seed kategori
insert into categories (name, slug, type) values
  ('Beras & Sembako','beras-sembako','product'),
  ('Minyak & Lemak','minyak-lemak','product'),
  ('Minuman','minuman','product'),
  ('Snack & Makanan','snack-makanan','product'),
  ('Promo & Penawaran','promo-penawaran','article'),
  ('Tips Belanja','tips-belanja','article');
```

### 3. Deploy ke Vercel
```bash
# Drag & drop folder dqmart ke vercel.com/new
# ATAU via CLI:
npm i -g vercel
cd dqmart
vercel
```

### 4. Buat akun admin
Daftar via `/register/`, lalu jalankan di Supabase SQL Editor:
```sql
update profiles set role = 'admin' where email = 'email-anda@contoh.com';
```

## Struktur URL
| URL | File |
|---|---|
| `/` | `index.html` |
| `/login/` | `login/index.html` |
| `/register/` | `register/index.html` |
| `/produk/` | `produk/index.html` |
| `/artikel/` | `artikel/index.html` |
| `/admin/` | `admin/index.html` |
| `/admin/products/` | `admin/products/index.html` |
| `/admin/articles/` | `admin/articles/index.html` |
| `/admin/users/` | `admin/users/index.html` |
