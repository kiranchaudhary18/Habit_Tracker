create extension if not exists "pgcrypto";

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  goal_type text not null,
  streak int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  date date not null,
  completed boolean not null default true,
  unique (habit_id, date)
);

create table if not exists public.ai_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  goal_type text not null,
  suggestion text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.ai_suggestions enable row level security;

-- Policies for habits (owner-only)
drop policy if exists "Habits select own" on public.habits;
create policy "Habits select own" on public.habits
  for select using (user_id = auth.uid());

drop policy if exists "Habits insert own" on public.habits;
create policy "Habits insert own" on public.habits
  for insert with check (user_id = auth.uid());

drop policy if exists "Habits update own" on public.habits;
create policy "Habits update own" on public.habits
  for update using (user_id = auth.uid());

drop policy if exists "Habits delete own" on public.habits;
create policy "Habits delete own" on public.habits
  for delete using (user_id = auth.uid());

-- Policies for habit_logs (must belong to user's habit)
drop policy if exists "Logs select via habits" on public.habit_logs;
create policy "Logs select via habits" on public.habit_logs
  for select using (
    exists (
      select 1 from public.habits h
      where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );

drop policy if exists "Logs insert via habits" on public.habit_logs;
create policy "Logs insert via habits" on public.habit_logs
  for insert with check (
    exists (
      select 1 from public.habits h
      where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );

drop policy if exists "Logs update via habits" on public.habit_logs;
create policy "Logs update via habits" on public.habit_logs
  for update using (
    exists (
      select 1 from public.habits h
      where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );

drop policy if exists "Logs delete via habits" on public.habit_logs;
create policy "Logs delete via habits" on public.habit_logs
  for delete using (
    exists (
      select 1 from public.habits h
      where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );

-- Policies for ai_suggestions (owner-only)
drop policy if exists "Suggestions select own" on public.ai_suggestions;
create policy "Suggestions select own" on public.ai_suggestions
  for select using (user_id = auth.uid());

drop policy if exists "Suggestions insert own" on public.ai_suggestions;
create policy "Suggestions insert own" on public.ai_suggestions
  for insert with check (user_id = auth.uid());
