create extension if not exists pgcrypto;

create table if not exists public.engagement_guest_invitations (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  guest_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists engagement_guest_invitations_created_at_idx
  on public.engagement_guest_invitations (created_at desc);

alter table public.engagement_guest_invitations enable row level security;
revoke all on table public.engagement_guest_invitations from anon, authenticated;
grant all on table public.engagement_guest_invitations to service_role;

create table if not exists public.engagement_rsvps (
  invitation_id uuid primary key references public.engagement_guest_invitations (id) on delete cascade,
  guest_name text not null,
  respondent_name text not null,
  attendance text not null check (attendance in ('attending', 'unable')),
  responded_at timestamptz not null default now()
);

create index if not exists engagement_rsvps_responded_at_idx
  on public.engagement_rsvps (responded_at desc);

alter table public.engagement_rsvps enable row level security;
revoke all on table public.engagement_rsvps from anon, authenticated;
grant all on table public.engagement_rsvps to service_role;
