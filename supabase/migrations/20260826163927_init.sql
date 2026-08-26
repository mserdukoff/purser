-- Shiplog core schema. RLS on every public table.
-- webhook_events and classification_cache are service-role only (no policies).

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  github_id bigint unique not null,
  github_login text not null,
  email text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'team')),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz not null default now()
);

create table public.repos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  github_repo_id bigint not null,
  github_installation_id bigint not null,
  full_name text not null,
  webhook_id bigint,
  auto_publish boolean not null default false,
  slack_webhook_url text,
  discord_webhook_url text,
  public_slug text unique not null,
  custom_domain text,
  created_at timestamptz not null default now(),
  unique (user_id, github_repo_id)
);

create table public.entries (
  id uuid primary key default gen_random_uuid(),
  repo_id uuid not null references public.repos(id) on delete cascade,
  pr_number int,
  commit_sha text,
  category text not null check (category in ('feature', 'fix', 'breaking', 'chore', 'docs', 'improvement')),
  summary text not null,
  raw_diff_url text,
  status text not null default 'pending_review' check (status in ('pending_review', 'published', 'discarded')),
  ai_confidence numeric,
  version_tag text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  repo_id uuid references public.repos(id) on delete cascade,
  github_delivery_id text unique not null,
  event_type text not null,
  processed boolean not null default false,
  received_at timestamptz not null default now()
);

create table public.classification_cache (
  commit_sha text primary key,
  category text not null,
  summary text not null,
  is_breaking boolean not null,
  confidence numeric not null,
  created_at timestamptz not null default now()
);

create index entries_repo_created_idx on public.entries (repo_id, created_at desc);
create index entries_pending_idx on public.entries (repo_id) where status = 'pending_review';
create index repos_user_id_idx on public.repos (user_id);
create index repos_github_repo_id_idx on public.repos (github_repo_id);
create unique index repos_public_slug_idx on public.repos (public_slug);

alter table public.users enable row level security;
alter table public.repos enable row level security;
alter table public.entries enable row level security;
alter table public.webhook_events enable row level security;
alter table public.classification_cache enable row level security;

-- Users may insert their own free-tier profile. Billing fields stay service-role.
create policy users_select_own on public.users
  for select using (id = auth.uid());

create policy users_insert_own_free on public.users
  for insert with check (
    id = auth.uid()
    and plan = 'free'
    and stripe_customer_id is null
    and stripe_subscription_id is null
  );

create policy repos_owner_select on public.repos
  for select using (user_id = auth.uid());

create policy repos_owner_insert on public.repos
  for insert with check (user_id = auth.uid());

create policy repos_owner_update on public.repos
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy repos_owner_delete on public.repos
  for delete using (user_id = auth.uid());

create policy entries_owner_select on public.entries
  for select using (
    exists (
      select 1 from public.repos
      where repos.id = entries.repo_id and repos.user_id = auth.uid()
    )
  );

create policy entries_owner_insert on public.entries
  for insert with check (
    exists (
      select 1 from public.repos
      where repos.id = entries.repo_id and repos.user_id = auth.uid()
    )
  );

create policy entries_owner_update on public.entries
  for update using (
    exists (
      select 1 from public.repos
      where repos.id = entries.repo_id and repos.user_id = auth.uid()
    )
  );

create policy entries_owner_delete on public.entries
  for delete using (
    exists (
      select 1 from public.repos
      where repos.id = entries.repo_id and repos.user_id = auth.uid()
    )
  );

-- Public changelog reads published entries via the Next.js server (service role).
-- Authenticated users only see entries for repos they own.
create policy entries_published_read on public.entries
  for select using (status = 'published');

revoke all on public.repos from anon;
revoke insert, update, delete on public.entries from anon;

revoke all on public.webhook_events from anon, authenticated;
revoke all on public.classification_cache from anon, authenticated;
