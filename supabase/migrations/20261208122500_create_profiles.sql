create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null
    check (char_length(btrim(display_name)) between 2 and 80),
  username text not null
    check (username ~ '^[a-z0-9][a-z0-9_.]{2,29}$'),
  avatar_url text,
  preferred_units text not null default 'kilometers'
    check (preferred_units in ('kilometers', 'miles')),
  running_preferences jsonb not null default '{}'::jsonb
    check (jsonb_typeof(running_preferences) = 'object'),
  visibility_settings jsonb not null default '{"profile":"private"}'::jsonb
    check (jsonb_typeof(visibility_settings) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_username_lower_idx
  on public.profiles (lower(username));

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (
  display_name,
  username,
  avatar_url,
  preferred_units,
  running_preferences,
  visibility_settings
) on table public.profiles to authenticated;

create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create function public.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_profile_updated_at();

create function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_display_name text;
  profile_username text;
begin
  profile_display_name := nullif(btrim(new.raw_user_meta_data ->> 'display_name'), '');
  profile_username := lower(nullif(btrim(new.raw_user_meta_data ->> 'username'), ''));

  if profile_display_name is null
    or char_length(profile_display_name) < 2
    or char_length(profile_display_name) > 80 then
    raise exception 'A valid display name is required to create a RunTrack profile.';
  end if;

  if profile_username is null
    or profile_username !~ '^[a-z0-9][a-z0-9_.]{2,29}$' then
    raise exception 'A valid username is required to create a RunTrack profile.';
  end if;

  insert into public.profiles (id, email, display_name, username)
  values (new.id, new.email, profile_display_name, profile_username);

  return new;
end;
$$;

revoke all on function public.create_profile_for_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.create_profile_for_new_user();

create function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles
    set email = new.email
    where id = new.id;
  end if;

  return new;
end;
$$;

revoke all on function public.sync_profile_email() from public, anon, authenticated;

create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row
  execute function public.sync_profile_email();
