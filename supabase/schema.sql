-- ============================================================
-- Signal App — Schéma complet + RLS
-- À coller dans : Supabase Dashboard > SQL Editor > New query
-- ============================================================

-- ─── EXTENSIONS ───────────────────────────────────────────────
-- uuid_generate_v4() disponible par défaut dans Supabase

-- ─── TABLE : sources ──────────────────────────────────────────
create table if not exists public.sources (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  type        text not null check (type in ('rss', 'youtube')),
  feed_url    text not null,
  metadata    jsonb default '{}'::jsonb,  -- favicon, description, emoji, color
  color       text,
  emoji       text,
  created_at  timestamptz default now(),

  unique (user_id, feed_url)  -- pas de doublon par utilisateur
);

-- ─── TABLE : saved_items ──────────────────────────────────────
create table if not exists public.saved_items (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  source_id     uuid references public.sources(id) on delete set null,
  title         text not null,
  url           text not null,
  description   text,
  thumbnail     text,
  published_at  timestamptz,
  saved_at      timestamptz default now(),

  unique (user_id, url)  -- pas de doublon
);

-- ─── TABLE : read_history ─────────────────────────────────────
create table if not exists public.read_history (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  item_url    text not null,
  read_at     timestamptz default now(),

  unique (user_id, item_url)
);

-- ─── TABLE : user_preferences ─────────────────────────────────
create table if not exists public.user_preferences (
  user_id         uuid primary key references auth.users(id) on delete cascade,
  default_sort    text default 'recent',
  default_filter  text default 'all',
  theme           text default 'light',
  updated_at      timestamptz default now()
);

-- ─── INDEXES (performance) ────────────────────────────────────
create index if not exists sources_user_id_idx       on public.sources(user_id);
create index if not exists saved_items_user_id_idx   on public.saved_items(user_id);
create index if not exists saved_items_saved_at_idx  on public.saved_items(saved_at desc);
create index if not exists read_history_user_id_idx  on public.read_history(user_id);
create index if not exists read_history_url_idx      on public.read_history(user_id, item_url);

-- ─── RLS : ACTIVATION ─────────────────────────────────────────
alter table public.sources          enable row level security;
alter table public.saved_items      enable row level security;
alter table public.read_history     enable row level security;
alter table public.user_preferences enable row level security;

-- ─── RLS : POLICIES — sources ─────────────────────────────────
create policy "sources: lecture propriétaire"
  on public.sources for select
  using (auth.uid() = user_id);

create policy "sources: insertion propriétaire"
  on public.sources for insert
  with check (auth.uid() = user_id);

create policy "sources: modification propriétaire"
  on public.sources for update
  using (auth.uid() = user_id);

create policy "sources: suppression propriétaire"
  on public.sources for delete
  using (auth.uid() = user_id);

-- ─── RLS : POLICIES — saved_items ─────────────────────────────
create policy "saved_items: lecture propriétaire"
  on public.saved_items for select
  using (auth.uid() = user_id);

create policy "saved_items: insertion propriétaire"
  on public.saved_items for insert
  with check (auth.uid() = user_id);

create policy "saved_items: modification propriétaire"
  on public.saved_items for update
  using (auth.uid() = user_id);

create policy "saved_items: suppression propriétaire"
  on public.saved_items for delete
  using (auth.uid() = user_id);

-- ─── RLS : POLICIES — read_history ────────────────────────────
create policy "read_history: lecture propriétaire"
  on public.read_history for select
  using (auth.uid() = user_id);

create policy "read_history: insertion propriétaire"
  on public.read_history for insert
  with check (auth.uid() = user_id);

create policy "read_history: suppression propriétaire"
  on public.read_history for delete
  using (auth.uid() = user_id);

-- ─── RLS : POLICIES — user_preferences ───────────────────────
create policy "preferences: lecture propriétaire"
  on public.user_preferences for select
  using (auth.uid() = user_id);

create policy "preferences: insertion propriétaire"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

create policy "preferences: modification propriétaire"
  on public.user_preferences for update
  using (auth.uid() = user_id);

-- ─── TRIGGER : créer les prefs au signup ──────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
