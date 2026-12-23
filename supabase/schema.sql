create extension if not exists pgcrypto;

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  category text not null check (char_length(category) between 1 and 80),
  description text not null default '' check (char_length(description) <= 1200),
  image_url text check (image_url is null or image_url ~ '^https?://'),
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.project_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^[0-9]{10}$'),
  project_type text not null check (project_type in (
    'New House Construction',
    'Labour Coordination',
    'Material Procurement',
    'On-Site Coordination',
    'Other Construction Work'
  )),
  details text not null default '' check (char_length(details) <= 1200),
  created_at timestamptz not null default now()
);

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.site_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

alter table public.site_admins enable row level security;
alter table public.projects enable row level security;
alter table public.project_leads enable row level security;

revoke all on public.site_admins, public.projects, public.project_leads from anon, authenticated;
grant select on public.site_admins to authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant insert on public.project_leads to anon, authenticated;
grant select, update, delete on public.project_leads to authenticated;

drop policy if exists "Admins can verify their own account" on public.site_admins;
create policy "Admins can verify their own account"
  on public.site_admins for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Visitors can read published projects" on public.projects;
create policy "Visitors can read published projects"
  on public.projects for select to anon, authenticated
  using (published or (select public.is_site_admin()));

drop policy if exists "Admins can manage projects" on public.projects;
create policy "Admins can manage projects"
  on public.projects for all to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));

drop policy if exists "Visitors can submit enquiries" on public.project_leads;
create policy "Visitors can submit enquiries"
  on public.project_leads for insert to anon, authenticated
  with check (
    char_length(name) between 1 and 80
    and phone ~ '^[0-9]{10}$'
    and project_type in (
      'New House Construction',
      'Labour Coordination',
      'Material Procurement',
      'On-Site Coordination',
      'Other Construction Work'
    )
    and char_length(details) <= 1200
  );

drop policy if exists "Admins can manage enquiries" on public.project_leads;
create policy "Admins can manage enquiries"
  on public.project_leads for all to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));
