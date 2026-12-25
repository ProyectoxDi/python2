-- PythonNeurobot: layered rate limiting for username/password sign-in.
-- Opaque HMAC keys only; the backing table is in a non-exposed schema.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table if not exists private.username_login_rate_limits (
  bucket_type text not null check (bucket_type in ('ip', 'username_ip')),
  bucket_hash text not null check (bucket_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  blocked_until timestamptz,
  updated_at timestamptz not null default now(),
  primary key (bucket_type, bucket_hash)
);

create index if not exists username_login_rate_limits_updated_idx
  on private.username_login_rate_limits (updated_at);

revoke all on private.username_login_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on private.username_login_rate_limits to service_role;

create or replace function private.consume_login_bucket(
  p_bucket_type text,
  p_bucket_hash text,
  p_max_attempts integer
)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_blocked_until timestamptz;
begin
  if p_bucket_type not in ('ip', 'username_ip')
    or p_bucket_hash is null
    or p_bucket_hash !~ '^[0-9a-f]{64}$'
    or p_max_attempts < 1 then
    raise exception 'Invalid rate-limit bucket';
  end if;

  insert into private.username_login_rate_limits as existing (
    bucket_type, bucket_hash, window_started_at, attempt_count, blocked_until, updated_at
  )
  values (p_bucket_type, p_bucket_hash, v_now, 1, null, v_now)
  on conflict (bucket_type, bucket_hash) do update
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
      when existing.attempt_count >= p_max_attempts then existing.attempt_count
      else existing.attempt_count + 1
    end,
    blocked_until = case
      when existing.blocked_until > v_now then existing.blocked_until
      when (existing.blocked_until is not null and existing.blocked_until <= v_now)
        or existing.window_started_at <= v_now - interval '15 minutes'
      then null
      when existing.attempt_count >= p_max_attempts then v_now + interval '15 minutes'
      else null
    end,
    updated_at = v_now
  returning blocked_until
  into v_blocked_until;

  if v_blocked_until is null then
    return 0;
  end if;

  return greatest(1, ceil(extract(epoch from (v_blocked_until - v_now)))::integer);
end;
$$;

revoke all on function private.consume_login_bucket(text, text, integer)
  from public, anon, authenticated, service_role;

create or replace function public.consume_username_login_attempt(
  p_username_ip_hash text,
  p_ip_hash text
)
returns table (allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
declare
  v_ip_retry integer;
  v_username_ip_retry integer;
begin
  if p_username_ip_hash is null or p_username_ip_hash !~ '^[0-9a-f]{64}$'
    or p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid rate-limit key';
  end if;

  -- Generous per-IP ceiling avoids disrupting groups sharing a school network.
  v_ip_retry := private.consume_login_bucket('ip', p_ip_hash, 600);
  -- A single username/IP pair receives up to 10 attempts per 15-minute window.
  v_username_ip_retry := private.consume_login_bucket('username_ip', p_username_ip_hash, 10);

  -- Opportunistic bounded cleanup keeps old opaque buckets from accumulating.
  if random() < 0.01 then
    delete from private.username_login_rate_limits
    where ctid in (
      select ctid
      from private.username_login_rate_limits
      where updated_at < clock_timestamp() - interval '2 hours'
      order by updated_at
      limit 500
    );
  end if;

  return query
    select
      v_ip_retry = 0 and v_username_ip_retry = 0,
      greatest(v_ip_retry, v_username_ip_retry);
end;
$$;

create or replace function public.reset_username_login_attempts(p_username_ip_hash text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
begin
  if p_username_ip_hash is null or p_username_ip_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid rate-limit key';
  end if;

  delete from private.username_login_rate_limits
  where bucket_type = 'username_ip'
    and bucket_hash = p_username_ip_hash;
end;
$$;

revoke all on function public.consume_username_login_attempt(text, text)
  from public, anon, authenticated;
revoke all on function public.reset_username_login_attempts(text)
  from public, anon, authenticated;
grant execute on function public.consume_username_login_attempt(text, text) to service_role;
grant execute on function public.reset_username_login_attempts(text) to service_role;

comment on table private.username_login_rate_limits is
  'Opaque HMAC IP and username/IP buckets for login throttling. No direct client access.';
