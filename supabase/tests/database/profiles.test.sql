-- Profile creation, constraints and Row Level Security.
-- Run with: npx supabase test db  (requires a running local Supabase stack)

begin;

create extension if not exists pgtap with schema extensions;

select plan(17);

-- Fixtures ------------------------------------------------------------------

insert into auth.users (id, email, raw_user_meta_data)
values
  (
    '00000000-0000-0000-0000-00000000000a',
    'alice@example.test',
    '{"display_name": "Alice Runner", "username": "Alice_01"}'
  ),
  (
    '00000000-0000-0000-0000-00000000000b',
    'bob@example.test',
    '{"display_name": "Bob Runner", "username": "bob.runs"}'
  );

-- Automatic profile creation -------------------------------------------------

select is(
  (select count(*)::int from public.profiles),
  2,
  'a profile is created for every new auth user'
);

select is(
  (select username from public.profiles
   where id = '00000000-0000-0000-0000-00000000000a'),
  'alice_01',
  'usernames are stored in lowercase'
);

select is(
  (select preferred_units from public.profiles
   where id = '00000000-0000-0000-0000-00000000000a'),
  'kilometers',
  'profiles get default preferences'
);

select throws_ok(
  $$insert into auth.users (id, email, raw_user_meta_data)
    values ('00000000-0000-0000-0000-00000000000c', 'c@example.test',
            '{"display_name": "Carol", "username": "ALICE_01"}')$$,
  '23505',
  null,
  'a username that differs only in case is rejected'
);

select throws_ok(
  $$insert into auth.users (id, email, raw_user_meta_data)
    values ('00000000-0000-0000-0000-00000000000d', 'd@example.test',
            '{"display_name": "Dan"}')$$,
  'P0001',
  'A valid username is required to create a RunTrack profile.',
  'sign-up without a username is rejected'
);

select throws_ok(
  $$insert into auth.users (id, email, raw_user_meta_data)
    values ('00000000-0000-0000-0000-00000000000e', 'e@example.test',
            '{"display_name": " ", "username": "erin"}')$$,
  'P0001',
  'A valid display name is required to create a RunTrack profile.',
  'sign-up without a display name is rejected'
);

-- Email sync -----------------------------------------------------------------

update auth.users
set email = 'alice.new@example.test'
where id = '00000000-0000-0000-0000-00000000000a';

select is(
  (select email from public.profiles
   where id = '00000000-0000-0000-0000-00000000000a'),
  'alice.new@example.test',
  'profile email follows the auth email'
);

-- Username availability ------------------------------------------------------

set local role anon;

select is(public.is_username_available('ALICE_01'), false,
  'taken usernames are unavailable regardless of case');
select is(public.is_username_available('new.runner'), true,
  'free usernames are available');
select is(public.is_username_available('x'), false,
  'invalid usernames are reported as unavailable');

select throws_ok(
  'select * from public.profiles',
  '42501',
  null,
  'anonymous users have no read access to profiles at all'
);

-- RLS as Alice ---------------------------------------------------------------

reset role;
set local role authenticated;
set local request.jwt.claims =
  '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select results_eq(
  'select id from public.profiles',
  $$values ('00000000-0000-0000-0000-00000000000a'::uuid)$$,
  'users can read only their own profile'
);

update public.profiles
set display_name = 'Alice Updated'
where id = '00000000-0000-0000-0000-00000000000a';

select is(
  (select display_name from public.profiles
   where id = '00000000-0000-0000-0000-00000000000a'),
  'Alice Updated',
  'users can update their own profile'
);

update public.profiles
set display_name = 'Hacked'
where id = '00000000-0000-0000-0000-00000000000b';

select throws_ok(
  $$update public.profiles set email = 'spoof@example.test'
    where id = '00000000-0000-0000-0000-00000000000a'$$,
  '42501',
  null,
  'users cannot change their profile email directly'
);

select throws_ok(
  $$insert into public.profiles (id, email, display_name, username)
    values ('00000000-0000-0000-0000-00000000000a', 'x@example.test', 'X', 'xxx')$$,
  '42501',
  null,
  'users cannot insert profiles directly'
);

select throws_ok(
  $$delete from public.profiles
    where id = '00000000-0000-0000-0000-00000000000a'$$,
  '42501',
  null,
  'users cannot delete profiles directly'
);

reset role;

select is(
  (select display_name from public.profiles
   where id = '00000000-0000-0000-0000-00000000000b'),
  'Bob Runner',
  'users cannot update another user''s profile'
);

select * from finish();

rollback;
