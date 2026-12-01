-- Personal Interactive Portfolio & Dynamic CMS
-- Task 1: Foundation schema, storage bucket, RLS, and auth security helpers.
-- Run this file in the Supabase SQL Editor with the postgres role.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  slug text not null unique,
  category text not null check (category in ('AI & Data', 'Backend', 'Fullstack')),
  summary jsonb not null,
  metrics_strip jsonb not null,
  problem_data jsonb not null,
  pipeline_logic jsonb not null,
  impact_result jsonb not null,
  tech_stack text[] not null default '{}',
  github_url text,
  demo_url text,
  thumbnail_url text,
  gallery_urls text[] not null default '{}',
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_title_bilingual check (jsonb_typeof(title) = 'object' and title ? 'id' and title ? 'en'),
  constraint projects_summary_bilingual check (jsonb_typeof(summary) = 'object' and summary ? 'id' and summary ? 'en'),
  constraint projects_metrics_strip_shape check (
    jsonb_typeof(metrics_strip) = 'object'
    and metrics_strip ? 'data_input'
    and metrics_strip ? 'core_logic'
    and metrics_strip ? 'impact'
  )
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  role_title jsonb not null,
  organization text not null,
  type text not null check (type in ('Competition', 'Internship', 'Organization')),
  period text not null,
  highlights jsonb not null,
  tags text[] not null default '{}',
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint experiences_role_title_bilingual check (jsonb_typeof(role_title) = 'object' and role_title ? 'id' and role_title ? 'en'),
  constraint experiences_highlights_bilingual check (jsonb_typeof(highlights) = 'object' and highlights ? 'id' and highlights ? 'en')
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  issuer text not null,
  issue_date text not null,
  credential_url text,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint certificates_title_bilingual check (jsonb_typeof(title) = 'object' and title ? 'id' and title ? 'en')
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity text not null check (entity in ('AUTH', 'PROJECT', 'EXPERIENCE', 'CERTIFICATE', 'SYSTEM')),
  details jsonb not null default '{}'::jsonb,
  severity text not null default 'INFO' check (severity in ('INFO', 'WARNING', 'CRITICAL')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Indexes
-- ---------------------------------------------------------------------------

create index if not exists projects_status_sort_idx on public.projects (status, sort_order asc);
create index if not exists projects_category_idx on public.projects (category);
create index if not exists projects_featured_idx on public.projects (is_featured) where is_featured = true;
create index if not exists experiences_sort_idx on public.experiences (sort_order asc);
create index if not exists certificates_sort_idx on public.certificates (sort_order asc);
create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);
create index if not exists audit_logs_action_created_idx on public.audit_logs (action, created_at desc);
create index if not exists audit_logs_ip_hash_idx on public.audit_logs ((details ->> 'ip_hash'));

-- ---------------------------------------------------------------------------
-- 3. updated_at trigger for projects
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
before update on public.projects
for each row
execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Auth security helper functions
--    The audit_logs table stays closed to anon. These SECURITY DEFINER
--    functions expose only the narrow operations needed before a session is
--    promoted to AAL2.
-- ---------------------------------------------------------------------------

create or replace function public.log_auth_event(
  p_action text,
  p_details jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_severity text;
begin
  if p_action not in ('LOGIN_SUCCESS', 'LOGIN_FAILED', 'MFA_VERIFIED') then
    raise exception 'Unsupported auth action: %', p_action using errcode = '22023';
  end if;

  if p_action in ('LOGIN_SUCCESS', 'MFA_VERIFIED') and auth.role() <> 'authenticated' then
    raise exception 'Action % requires an authenticated session', p_action using errcode = '42501';
  end if;

  v_severity := case when p_action = 'LOGIN_FAILED' then 'WARNING' else 'INFO' end;

  insert into public.audit_logs (action, entity, details, severity)
  values (p_action, 'AUTH', coalesce(p_details, '{}'::jsonb), v_severity)
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.log_auth_event(text, jsonb) from public;
grant execute on function public.log_auth_event(text, jsonb) to anon, authenticated;

create or replace function public.count_recent_login_failures(
  p_ip_hash text,
  p_window_minutes integer default 15
)
returns integer
language sql
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.audit_logs
  where action = 'LOGIN_FAILED'
    and details ->> 'ip_hash' = p_ip_hash
    and created_at >= now() - make_interval(mins => least(greatest(p_window_minutes, 1), 60));
$$;

revoke all on function public.count_recent_login_failures(text, integer) from public;
grant execute on function public.count_recent_login_failures(text, integer) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. Row Level Security
-- ---------------------------------------------------------------------------

alter table public.projects enable row level security;
alter table public.experiences enable row level security;
alter table public.certificates enable row level security;
alter table public.audit_logs enable row level security;

-- projects: anon can read published rows only; authenticated admins manage all.
drop policy if exists "projects_anon_read_published" on public.projects;
create policy "projects_anon_read_published"
on public.projects
for select
to anon
using (status = 'published');

drop policy if exists "projects_authenticated_all" on public.projects;
create policy "projects_authenticated_all"
on public.projects
for all
to authenticated
using (true)
with check (true);

-- experiences: public read; authenticated full access.
drop policy if exists "experiences_anon_read" on public.experiences;
create policy "experiences_anon_read"
on public.experiences
for select
to anon
using (true);

drop policy if exists "experiences_authenticated_all" on public.experiences;
create policy "experiences_authenticated_all"
on public.experiences
for all
to authenticated
using (true)
with check (true);

-- certificates: public read; authenticated full access.
drop policy if exists "certificates_anon_read" on public.certificates;
create policy "certificates_anon_read"
on public.certificates
for select
to anon
using (true);

drop policy if exists "certificates_authenticated_all" on public.certificates;
create policy "certificates_authenticated_all"
on public.certificates
for all
to authenticated
using (true)
with check (true);

-- audit_logs: no anon access at all; authenticated admins have full access.
drop policy if exists "audit_logs_authenticated_all" on public.audit_logs;
create policy "audit_logs_authenticated_all"
on public.audit_logs
for all
to authenticated
using (true)
with check (true);

-- ---------------------------------------------------------------------------
-- 6. Table grants (RLS still enforces the real access rules)
-- ---------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on public.projects, public.experiences, public.certificates to anon;
revoke all on public.audit_logs from anon;

grant all on public.projects, public.experiences, public.certificates, public.audit_logs to authenticated;

-- ---------------------------------------------------------------------------
-- 7. Storage bucket for public portfolio assets
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-assets',
  'portfolio-assets',
  true,
  5242880,
  array['image/webp', 'application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio_assets_public_read" on storage.objects;
create policy "portfolio_assets_public_read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio_assets_authenticated_insert" on storage.objects;
create policy "portfolio_assets_authenticated_insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio_assets_authenticated_update" on storage.objects;
create policy "portfolio_assets_authenticated_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'portfolio-assets')
with check (bucket_id = 'portfolio-assets');

drop policy if exists "portfolio_assets_authenticated_delete" on storage.objects;
create policy "portfolio_assets_authenticated_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'portfolio-assets');
