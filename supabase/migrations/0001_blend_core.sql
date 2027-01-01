-- Blend core schema foundation. Apply to a fresh Supabase project after review.
create extension if not exists pgcrypto;

create type public.intent_status as enum ('tonight','this_week','ongoing','chat_only');
create type public.media_permission as enum ('ask_first','welcome','no_media');
create type public.media_lifecycle as enum ('pending','approved','rejected','revoked','expired');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 32),
  birth_date date not null,
  gender text not null,
  looking_for text[] not null default '{}',
  intents text[] not null default '{}',
  bio text not null default '' check (char_length(bio) <= 300),
  boundaries text not null default '' check (char_length(boundaries) <= 500),
  city text,
  area_code text,
  latitude_coarse double precision,
  longitude_coarse double precision,
  verified_adult boolean not null default false,
  verified_profile boolean not null default false,
  paused boolean not null default false,
  incognito boolean not null default false,
  discreet boolean not null default false,
  tonight_until timestamptz,
  photo_permission public.media_permission not null default 'ask_first',
  intimate_media_allowed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint adult_birthdate check (birth_date <= (current_date - interval '18 years')::date)
);

create table public.profile_media (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null unique,
  lifecycle public.media_lifecycle not null default 'pending',
  is_intimate boolean not null default false,
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

create table public.likes (
  from_user uuid not null references public.profiles(id) on delete cascade,
  to_user uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(from_user,to_user),
  check(from_user <> to_user)
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  user_low uuid not null references public.profiles(id) on delete cascade,
  user_high uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check(user_low < user_high),
  unique(user_low,user_high)
);

create table public.blocks (
  blocker uuid not null references public.profiles(id) on delete cascade,
  blocked uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(blocker,blocked), check(blocker <> blocked)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid references public.profiles(id) on delete set null,
  reported uuid references public.profiles(id) on delete cascade,
  category text not null,
  details text not null default '' check(char_length(details) <= 2000),
  status text not null default 'open' check(status in ('open','reviewing','actioned','dismissed')),
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check(char_length(body) between 1 and 3000),
  message_kind text not null default 'text' check(message_kind in ('text','game_invite','spark')),
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
create index messages_match_created_idx on public.messages(match_id,created_at desc);

create table public.media_permissions (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  viewer_id uuid not null references public.profiles(id) on delete cascade,
  allow_intimate boolean not null default false,
  allow_saving boolean not null default false,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique(match_id,owner_id,viewer_id)
);

create table public.media_unlocks (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.profile_media(id) on delete cascade,
  viewer_id uuid not null references public.profiles(id) on delete cascade,
  price_tokens integer not null check(price_tokens >= 0),
  confirmed_at timestamptz not null default now(),
  expires_at timestamptz not null,
  unique(media_id,viewer_id)
);

create table public.vault_saves (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.profile_media(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  saver_id uuid not null references public.profiles(id) on delete cascade,
  sender_allowed boolean not null default false,
  recipient_confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  check(owner_id <> saver_id),
  check(sender_allowed and recipient_confirmed)
);

create table public.plans (
  code text primary key,
  label text not null,
  monthly_price_kes integer not null check(monthly_price_kes >= 0),
  available_to text not null check(available_to in ('women_free','men','all')),
  active boolean not null default true
);
insert into public.plans(code,label,monthly_price_kes,available_to) values
 ('women_free','Women — Free',0,'women_free'),
 ('genz_men','Gen Z — Proposed',700,'men'),
 ('millennial_men','Millennial — Proposed',900,'men'),
 ('genx_men','Gen X — Proposed',1200,'men'),
 ('boomer_men','Boomer — Proposed',1500,'men')
on conflict(code) do nothing;

create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  amount_kes integer not null check(amount_kes > 0),
  status text not null default 'pending' check(status in ('pending','paid','refunded','failed')),
  provider_reference text unique,
  created_at timestamptz not null default now(),
  check(sender_id <> recipient_id)
);

create table public.reward_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_key text not null,
  credits integer not null check(credits > 0),
  reason text not null,
  created_at timestamptz not null default now(),
  unique(user_id,event_key)
);

create table public.daily_sparks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  spark_date date not null,
  answer text not null check(char_length(answer) <= 500),
  created_at timestamptz not null default now(),
  primary key(user_id,spark_date)
);

create table public.chat_streaks (
  match_id uuid primary key references public.matches(id) on delete cascade,
  last_day date not null,
  consecutive_days integer not null default 0 check(consecutive_days >= 0),
  paused boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  nearby_visibility boolean not null default false,
  minimum_nearby_cohort integer not null default 20 check(minimum_nearby_cohort >= 20),
  push_discreet boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Helper: match participant check. RLS does not rely on client-provided membership.
create or replace function public.is_match_member(p_match uuid)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.matches m where m.id=p_match and auth.uid() in (m.user_low,m.user_high))
$$;
revoke all on function public.is_match_member(uuid) from public, anon;
grant execute on function public.is_match_member(uuid) to authenticated;

-- Enable RLS everywhere user data is stored.
do $$ declare t text; begin
 foreach t in array array['profiles','profile_media','likes','matches','blocks','reports','messages','media_permissions','media_unlocks','vault_saves','gifts','reward_ledger','daily_sparks','chat_streaks','user_preferences'] loop
  execute format('alter table public.%I enable row level security',t);
 end loop;
end $$;

-- Profiles: users may read only profiles which have opted into discovery in a future RPC; direct table read is self-only.
create policy profiles_self_select on public.profiles for select to authenticated using(id=auth.uid());
create policy profiles_self_insert on public.profiles for insert to authenticated with check(id=auth.uid());
create policy profiles_self_update on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());

create policy profile_media_owner_select on public.profile_media for select to authenticated using(owner_id=auth.uid());
create policy likes_participant_select on public.likes for select to authenticated using(from_user=auth.uid() or to_user=auth.uid());
create policy likes_self_insert on public.likes for insert to authenticated with check(from_user=auth.uid() and to_user<>auth.uid());
create policy matches_participant_select on public.matches for select to authenticated using(auth.uid() in(user_low,user_high));
create policy blocks_owner_all on public.blocks for all to authenticated using(blocker=auth.uid()) with check(blocker=auth.uid());
create policy reports_reporter_select on public.reports for select to authenticated using(reporter=auth.uid());
create policy reports_reporter_insert on public.reports for insert to authenticated with check(reporter=auth.uid());
create policy messages_participant_select on public.messages for select to authenticated using(public.is_match_member(match_id));
create policy messages_sender_insert on public.messages for insert to authenticated with check(sender_id=auth.uid() and public.is_match_member(match_id));
create policy media_permissions_participant_select on public.media_permissions for select to authenticated using(auth.uid() in(owner_id,viewer_id) and public.is_match_member(match_id));
create policy media_unlock_viewer_select on public.media_unlocks for select to authenticated using(viewer_id=auth.uid());
create policy vault_saver_select on public.vault_saves for select to authenticated using(saver_id=auth.uid());
create policy gifts_participant_select on public.gifts for select to authenticated using(auth.uid() in(sender_id,recipient_id));
create policy reward_owner_select on public.reward_ledger for select to authenticated using(user_id=auth.uid());
create policy sparks_owner_all on public.daily_sparks for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy streak_participant_select on public.chat_streaks for select to authenticated using(public.is_match_member(match_id));
create policy preferences_owner_all on public.user_preferences for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());

-- Clients cannot set prices, payment status, reward balances, vault grants or media unlock records directly.
revoke insert, update, delete on public.plans, public.gifts, public.reward_ledger, public.media_unlocks, public.vault_saves from anon, authenticated;
revoke update, delete on public.matches from anon, authenticated;
revoke update, delete on public.messages from anon, authenticated;
revoke all on public.profile_media from anon, authenticated;
grant select on public.plans to authenticated;
grant select on public.profiles, public.matches, public.messages, public.likes, public.blocks, public.reports, public.media_permissions, public.gifts, public.reward_ledger, public.daily_sparks, public.chat_streaks, public.user_preferences to authenticated;
grant insert on public.profiles, public.likes, public.reports, public.messages to authenticated;
grant update(display_name,gender,looking_for,intents,bio,boundaries,city,area_code,latitude_coarse,longitude_coarse,paused,incognito,discreet,tonight_until,photo_permission,intimate_media_allowed,updated_at) on public.profiles to authenticated;

-- NOTE: production discovery, mutual-match creation, media grants, payment fulfillment, gift settlement,
-- rewards and admin actions must be implemented as audited SECURITY DEFINER RPCs or Edge Functions.
-- Do not expose service_role in the browser. Review RLS and test with anon/authenticated/service_role
-- identities before any real user data is accepted.
