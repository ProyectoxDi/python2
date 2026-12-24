-- PythonNeurobot / Academia Python
-- Esquema remoto para el progreso individual. La identidad remota es auth.users.id.

create table if not exists public.student_progress (
  student_id uuid not null references auth.users(id) on delete cascade,
  topic_id integer not null check (topic_id > 0),
  challenge_id integer not null check (challenge_id > 0),
  passed boolean not null default false,
  attempts_count integer not null default 0 check (attempts_count >= 0),
  first_passed_at timestamptz,
  last_attempt_at timestamptz,
  local_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (student_id, topic_id, challenge_id),
  constraint student_progress_passed_timestamp_check
    check (passed or first_passed_at is null)
);

create table if not exists public.challenge_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  local_attempt_id text not null check (length(local_attempt_id) between 1 and 160),
  topic_id integer not null check (topic_id > 0),
  level_id integer not null check (level_id > 0),
  challenge_id integer not null check (challenge_id > 0),
  attempt_number integer not null check (attempt_number > 0),
  started_at timestamptz not null,
  completed_at timestamptz,
  execution_status text not null default 'running',
  evaluation_status text not null default 'pending',
  passed boolean not null default false,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint challenge_attempts_completion_check
    check (completed_at is not null or (passed = false and evaluation_status = 'pending')),
  constraint challenge_attempts_passed_check
    check (passed = false or completed_at is not null),
  constraint challenge_attempts_local_identity_unique
    unique (student_id, local_attempt_id)
);

create index if not exists challenge_attempts_student_started_idx
  on public.challenge_attempts (student_id, started_at desc);
create index if not exists challenge_attempts_student_challenge_idx
  on public.challenge_attempts (student_id, topic_id, challenge_id);
create index if not exists student_progress_student_topic_idx
  on public.student_progress (student_id, topic_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists student_progress_set_updated_at on public.student_progress;
create trigger student_progress_set_updated_at
  before update on public.student_progress
  for each row execute function public.set_updated_at();
drop trigger if exists challenge_attempts_set_updated_at on public.challenge_attempts;
create trigger challenge_attempts_set_updated_at
  before update on public.challenge_attempts
  for each row execute function public.set_updated_at();

-- Evita que una sincronización concurrente antigua revierta aprobaciones o fechas.
create or replace function public.keep_student_progress_monotonic()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.passed := old.passed or new.passed;
  new.attempts_count := greatest(old.attempts_count, new.attempts_count);

  if old.first_passed_at is not null and new.first_passed_at is not null then
    new.first_passed_at := least(old.first_passed_at, new.first_passed_at);
  elsif old.first_passed_at is not null then
    new.first_passed_at := old.first_passed_at;
  end if;

  if old.last_attempt_at is not null and new.last_attempt_at is not null then
    new.last_attempt_at := greatest(old.last_attempt_at, new.last_attempt_at);
  elsif old.last_attempt_at is not null then
    new.last_attempt_at := old.last_attempt_at;
  end if;

  if old.local_updated_at is not null and new.local_updated_at is not null then
    new.local_updated_at := greatest(old.local_updated_at, new.local_updated_at);
  elsif old.local_updated_at is not null then
    new.local_updated_at := old.local_updated_at;
  end if;

  return new;
end;
$$;

drop trigger if exists student_progress_monotonic_guard on public.student_progress;
create trigger student_progress_monotonic_guard
  before update on public.student_progress
  for each row execute function public.keep_student_progress_monotonic();

-- Un intento terminado conserva su resultado; la identidad del intento es inmutable.
create or replace function public.keep_attempt_result_monotonic()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.student_id := old.student_id;
  new.local_attempt_id := old.local_attempt_id;
  new.topic_id := old.topic_id;
  new.level_id := old.level_id;
  new.challenge_id := old.challenge_id;
  new.started_at := old.started_at;
  new.passed := old.passed or new.passed;

  if old.completed_at is not null then
    new.completed_at := old.completed_at;
    new.execution_status := old.execution_status;
    new.evaluation_status := old.evaluation_status;
    new.error := old.error;
  end if;

  return new;
end;
$$;

drop trigger if exists challenge_attempts_monotonic_guard on public.challenge_attempts;
create trigger challenge_attempts_monotonic_guard
  before update on public.challenge_attempts
  for each row execute function public.keep_attempt_result_monotonic();

alter table public.student_progress enable row level security;
alter table public.challenge_attempts enable row level security;

drop policy if exists "Students read own progress" on public.student_progress;
create policy "Students read own progress" on public.student_progress
  for select to authenticated using ((select auth.uid()) = student_id);
drop policy if exists "Students insert own progress" on public.student_progress;
create policy "Students insert own progress" on public.student_progress
  for insert to authenticated with check ((select auth.uid()) = student_id);
drop policy if exists "Students update own progress" on public.student_progress;
create policy "Students update own progress" on public.student_progress
  for update to authenticated using ((select auth.uid()) = student_id)
  with check ((select auth.uid()) = student_id);

drop policy if exists "Students read own attempts" on public.challenge_attempts;
create policy "Students read own attempts" on public.challenge_attempts
  for select to authenticated using ((select auth.uid()) = student_id);
drop policy if exists "Students insert own attempts" on public.challenge_attempts;
create policy "Students insert own attempts" on public.challenge_attempts
  for insert to authenticated with check ((select auth.uid()) = student_id);
drop policy if exists "Students update own attempts" on public.challenge_attempts;
create policy "Students update own attempts" on public.challenge_attempts
  for update to authenticated using ((select auth.uid()) = student_id)
  with check ((select auth.uid()) = student_id);

-- Eliminar permisos heredados y conceder solo las operaciones necesarias.
revoke all on public.student_progress from anon, authenticated;
revoke all on public.challenge_attempts from anon, authenticated;
grant select, insert, update on public.student_progress to authenticated;
grant select, insert, update on public.challenge_attempts to authenticated;
