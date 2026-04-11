-- ============================================================
-- SparkFlow Database Schema
-- Run this in your Supabase SQL editor to set up the tables.
-- ============================================================

-- Enable UUID extension (already enabled by default in Supabase)
create extension if not exists "uuid-ossp";

-- ─── Contacts ────────────────────────────────────────────────
-- Stores every contact form submission as a lead.
create table if not exists public.contacts (
  id           uuid primary key default uuid_generate_v4(),
  first_name   text not null,
  last_name    text not null,
  email        text not null,
  company      text,
  website      text,
  services     text[],          -- array of selected service names
  message      text not null,
  created_at   timestamptz not null default now()
);

-- Index for quick lookup by email (e.g. dedupe check)
create index if not exists contacts_email_idx on public.contacts (email);

-- ─── Newsletter Subscribers ───────────────────────────────────
create table if not exists public.newsletter_subscribers (
  id           uuid primary key default uuid_generate_v4(),
  email        text not null unique,
  subscribed   boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ─── Row Level Security ───────────────────────────────────────
-- These tables are server-side only — no direct client access.
alter table public.contacts               enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Only the service role (backend) can read/write these tables.
-- No policies = no access for anon/authenticated Supabase clients.
-- The backend uses the service role key and bypasses RLS entirely.

-- ─── Dashboard Clients ───────────────────────────────────────
-- Each row links a Supabase auth user to their client profile.
create table if not exists public.client_profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  full_name    text,
  company      text,
  plan         text default 'starter',   -- starter | growth | enterprise
  created_at   timestamptz not null default now()
);

alter table public.client_profiles enable row level security;

-- Clients can only read their own profile
create policy "Clients read own profile"
  on public.client_profiles for select
  using (auth.uid() = id);

-- Clients can update their own profile
create policy "Clients update own profile"
  on public.client_profiles for update
  using (auth.uid() = id);
