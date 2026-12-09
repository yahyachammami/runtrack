-- Lets the sign-up screen check a username before creating the Auth user.
--
-- A duplicate username makes the profile trigger fail inside the auth.users
-- insert, and Supabase Auth masks that as a generic "Database error saving new
-- user". Checking first gives users an actionable message. The unique index
-- remains the authority: a race between two sign-ups still fails safely.
--
-- Privacy: this reveals only whether a username is taken, never who owns it or
-- any other profile data.

create function public.is_username_available(candidate text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    lower(btrim(candidate)) ~ '^[a-z0-9][a-z0-9_.]{2,29}$'
    and not exists (
      select 1
      from public.profiles
      where lower(username) = lower(btrim(candidate))
    );
$$;

revoke all on function public.is_username_available(text) from public;
grant execute on function public.is_username_available(text) to anon, authenticated;
