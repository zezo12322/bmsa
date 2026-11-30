-- Public submission forms. Run once in Supabase SQL Editor AFTER 20261201_exchange_reviews.sql. Safe to re-run.
--
--   bmsa_inbox            private sign-ups: partner enquiries, mentors, mentees, alumni
--                         (admin: Inbox; public insert only, never publicly readable)
--   bmsa_opportunities    members may suggest an opportunity  -> arrives as Draft
--   bmsa_exchange_stories students may send their story       -> arrives as Draft
--
-- Published rows of the last two tables are readable by anyone, so those forms
-- never collect contact details. Limits on public inserts live in the policies,
-- so admin edits and existing rows are not affected.

create table if not exists public.bmsa_inbox (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('partner', 'mentor', 'mentee', 'alumni')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 160),
  phone text not null check (char_length(phone) between 1 and 40),
  organization text check (char_length(organization) <= 160),
  stage text check (char_length(stage) <= 120),
  topic text check (char_length(topic) <= 160),
  help text[] not null default array[]::text[] check (cardinality(help) <= 10),
  message text check (char_length(message) <= 3000),
  locale text not null default 'en' check (locale in ('en', 'ar')),
  status text not null default 'new' check (status in ('new', 'contacted', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bmsa_inbox_kind_created on public.bmsa_inbox(kind, created_at desc);

drop trigger if exists set_bmsa_inbox_updated_at on public.bmsa_inbox;
create trigger set_bmsa_inbox_updated_at before update on public.bmsa_inbox
for each row execute function public.set_updated_at();

alter table public.bmsa_inbox enable row level security;

drop policy if exists "Public insert inbox" on public.bmsa_inbox;
drop policy if exists "Admins manage inbox" on public.bmsa_inbox;
create policy "Public insert inbox" on public.bmsa_inbox
  for insert to anon, authenticated with check (status = 'new');
create policy "Admins manage inbox" on public.bmsa_inbox
  for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Suggested opportunities: draft only, http(s) link, sane lengths.
drop policy if exists "Public submit unpublished opportunities" on public.bmsa_opportunities;
create policy "Public submit unpublished opportunities" on public.bmsa_opportunities
  for insert to anon, authenticated
  with check (
    published = false
    and sort_order = 0
    and opens_at is null
    and char_length(title_en) between 1 and 160
    and coalesce(char_length(title_ar), 0) <= 160
    and coalesce(char_length(tag_en), 0) <= 80
    and coalesce(char_length(tag_ar), 0) <= 80
    and coalesce(char_length(body_en), 0) <= 3000
    and coalesce(char_length(body_ar), 0) <= 3000
    and (apply_url is null or (apply_url ~* '^https?://[^[:space:]]+$' and char_length(apply_url) <= 500))
  );

-- Submitted stories: draft only, no image URL from the public, sane lengths.
drop policy if exists "Public submit unpublished stories" on public.bmsa_exchange_stories;
create policy "Public submit unpublished stories" on public.bmsa_exchange_stories
  for insert to anon, authenticated
  with check (
    published = false
    and sort_order = 0
    and image_url is null
    and flag is null
    and slug ~ '^story-[a-z0-9]{8}$'
    and char_length(student_name_en) between 1 and 120
    and coalesce(char_length(student_name_ar), 0) <= 120
    and coalesce(char_length(academic_year_en), 0) <= 40
    and coalesce(char_length(academic_year_ar), 0) <= 40
    and coalesce(char_length(country_en), 0) <= 80
    and coalesce(char_length(country_ar), 0) <= 80
    and coalesce(char_length(host_en), 0) <= 160
    and coalesce(char_length(host_ar), 0) <= 160
    and coalesce(char_length(period_en), 0) <= 60
    and coalesce(char_length(period_ar), 0) <= 60
    and coalesce(char_length(quote_en), 0) <= 300
    and coalesce(char_length(quote_ar), 0) <= 300
    and coalesce(char_length(story_en), 0) <= 5000
    and coalesce(char_length(story_ar), 0) <= 5000
  );
