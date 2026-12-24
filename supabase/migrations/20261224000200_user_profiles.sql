-- PythonNeurobot: perfiles y roles de acceso.
-- Los roles se asignan exclusivamente desde el entorno administrativo.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  display_name text not null,
  role text not null default 'student'
    check (role in ('admin', 'teacher', 'student')),
  status text not null default 'active'
    check (status in ('active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format
    check (username ~ '^[A-Za-z0-9][A-Za-z0-9._-]{2,31}$')
);

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username));

create index if not exists profiles_role_status_idx
  on public.profiles (role, status);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

-- No se concede INSERT, UPDATE ni DELETE a authenticated.
-- Las altas y cambios de rol se realizan mediante funciones administrativas.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

-- No crear un administrador automáticamente. El primer administrador
-- debe aprovisionarse de forma manual y segura desde el panel/SQL de Supabase.
