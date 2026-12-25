-- SOUNDWAVE initial schema. Run in Supabase SQL Editor.
-- All user-facing tables use RLS. Admin authorization is checked against profiles.role.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  username text unique,
  role text not null default 'listener' check (role in ('listener','artist','producer','label','admin','founder')),
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  artist_name text not null,
  bio text,
  verification_badge text check (verification_badge in ('blue','green','purple','gold') or verification_badge is null),
  verification_status text not null default 'not_submitted' check (verification_status in ('not_submitted','pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  title text not null,
  genre text,
  audio_path text,
  artwork_path text,
  release_status text not null default 'draft' check (release_status in ('draft','submitted','under_review','approved','rejected','delivered')),
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  category text not null check (category in ('feedback','review','bug','invitation','partnership','other')),
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new','in_review','responded','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  details text,
  created_at timestamptz not null default now()
);

create index if not exists artists_owner_id_idx on public.artists(owner_id);
create index if not exists tracks_artist_id_idx on public.tracks(artist_id);
create index if not exists feedback_created_at_idx on public.feedback(created_at desc);
create index if not exists admin_audit_created_at_idx on public.admin_audit_logs(created_at desc);

-- Automatically create a listener profile for each new auth user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name',''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Role check helper. SECURITY DEFINER avoids recursive RLS lookups.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin','founder')
  );
$$;

alter table public.profiles enable row level security;
alter table public.artists enable row level security;
alter table public.tracks enable row level security;
alter table public.feedback enable row level security;
alter table public.admin_audit_logs enable row level security;

-- Profiles: users can read public profile basics and update only their own non-role fields.
drop policy if exists "Profiles are readable by signed-in users" on public.profiles;
create policy "Profiles are readable by signed-in users" on public.profiles
for select to authenticated using (true);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
for update to authenticated
using (id = (select auth.uid()) or public.is_admin())
with check (id = (select auth.uid()) or public.is_admin());

-- Prevent ordinary clients from changing their own role. Role changes should be
-- performed by the project owner through a trusted administrative process.
revoke update on public.profiles from authenticated;
grant update (display_name, username, avatar_url) on public.profiles to authenticated;

-- Artists: public read; owner can create/update own; admins can manage.
drop policy if exists "Artists readable" on public.artists;
create policy "Artists readable" on public.artists for select to authenticated using (true);
drop policy if exists "Artists create own" on public.artists;
create policy "Artists create own" on public.artists for insert to authenticated with check (owner_id = (select auth.uid()));
drop policy if exists "Artists update own or admin" on public.artists;
create policy "Artists update own or admin" on public.artists for update to authenticated using (owner_id = (select auth.uid()) or public.is_admin()) with check (owner_id = (select auth.uid()) or public.is_admin());

-- Tracks: visible to signed-in users in this starter; owner/admin controls changes.
drop policy if exists "Tracks readable" on public.tracks;
create policy "Tracks readable" on public.tracks for select to authenticated using (true);
drop policy if exists "Artist owners insert tracks" on public.tracks;
create policy "Artist owners insert tracks" on public.tracks for insert to authenticated
with check (exists(select 1 from public.artists a where a.id=artist_id and a.owner_id=(select auth.uid())));
drop policy if exists "Artist owners update tracks" on public.tracks;
create policy "Artist owners update tracks" on public.tracks for update to authenticated
using (exists(select 1 from public.artists a where a.id=artist_id and a.owner_id=(select auth.uid())) or public.is_admin())
with check (exists(select 1 from public.artists a where a.id=artist_id and a.owner_id=(select auth.uid())) or public.is_admin());

-- Feedback: authenticated users can submit; only admins can view/manage.
drop policy if exists "Users submit feedback" on public.feedback;
create policy "Users submit feedback" on public.feedback for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Admins read feedback" on public.feedback;
create policy "Admins read feedback" on public.feedback for select to authenticated using (public.is_admin());
drop policy if exists "Admins update feedback" on public.feedback;
create policy "Admins update feedback" on public.feedback for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Audit log: admin-only read. Do not allow clients to insert arbitrary audit records.
drop policy if exists "Admins read audit logs" on public.admin_audit_logs;
create policy "Admins read audit logs" on public.admin_audit_logs for select to authenticated using (public.is_admin());

grant execute on function public.is_admin() to authenticated;
