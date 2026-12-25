-- PythonNeurobot: rate limiting for username/password sign-in.
-- The backing table lives in a non-exposed schema. Only the service role can
-- invoke the public RPC wrappers; no browser role receives table access.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table if not exists private.username_login_rate_limits (
  username_hash text primary key
    check (username_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  blocked_until timestamptz,
  updated_at timestamptz not null default now()
);

revoke all on private.username_login_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on private.username_login_rate_limits to service_role;

create or replace function public.consume_username_login_attempt(p_username_hash text)
returns table (allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_attempt_count integer;
  v_blocked_until timestamptz;
begin
  if p_username_hash is null or p_username_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid rate-limit key';
  end if;

  insert into private.username_login_rate_limits as existing (
    username_hash, window_started_at, attempt_count, blocked_until, updated_at
  )
  values (p_username_hash, v_now, 1, null, v_now)
  on conflict (username_hash) do update
  set
    window_started_at = case
      when (existing.blocked_until is not null and existing.blocked_until <= v_now)
        or existing.window_started_at <= v_now - interval '15 minutes'
      then v_now
      else existing.window_started_at
    end,
    attempt_count = case
      when (existing.blocked_until is not null and existing.blocked_until <= v_now)
        or existing.window_started_at <= v_now - interval '15 minutes'
      then 1
      when existing.blocked_until > v_now then existing.attempt_count
      when existing.attempt_count >= 10 then existing.attempt_count
      else existing.attempt_count + 1
    end,
    blocked_until = case
      when existing.blocked_until > v_now then existing.blocked_until
      when (existing.blocked_until is not null and existing.blocked_until <= v_now)
        or existing.window_started_at <= v_now - interval '15 minutes'
      then null
      when existing.attempt_count >= 10 then v_now + interval '15 minutes'
      else null
    end,
    updated_at = v_now
  returning attempt_count, blocked_until
  into v_attempt_count, v_blocked_until;

  return query
    select
      v_blocked_until is null,
      case
        when v_blocked_until is null then 0
        else greatest(1, ceil(extract(epoch from (v_blocked_until - v_now)))::integer)
      end;
end;
$$;

create or replace function public.reset_username_login_attempts(p_username_hash text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
begin
  if p_username_hash is null or p_username_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid rate-limit key';
  end if;

  delete from private.username_login_rate_limits
  where username_hash = p_username_hash;
end;
$$;

revoke all on function public.consume_username_login_attempt(text) from public, anon, authenticated;
revoke all on function public.reset_username_login_attempts(text) from public, anon, authenticated;
grant execute on function public.consume_username_login_attempt(text) to service_role;
grant execute on function public.reset_username_login_attempts(text) to service_role;

comment on table private.username_login_rate_limits is
  'Opaque HMAC keys and counters for username login throttling. No direct client access.';
