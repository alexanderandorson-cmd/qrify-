create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text, email text, created_at timestamptz not null default now()
);
create table if not exists public.qr_codes (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, qr_type text not null, content text not null,
 customization jsonb not null default '{}', created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.qr_codes enable row level security;
create policy "Own profile" on public.profiles for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "Own codes" on public.qr_codes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists qr_codes_user_id_idx on public.qr_codes(user_id);
