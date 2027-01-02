-- Safe to run again: it only adds what is missing. Run with: npm run db:setup

-- One person, one mobile number. Passwords need not differ: each is salted, so equal ones do not look equal here.
create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique check (phone ~ '^01[3-9][0-9]{8}$'),
  name text not null,
  password_hash text not null,
  demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- What a number opens. A parent of two children has two rows; a teacher whose child is a student has one of each.
create table if not exists access (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references accounts on delete cascade,
  place text not null,               -- the institution's slug, or 'admin'
  role text not null check (role in ('head', 'teacher', 'student', 'admin')),
  campus text not null default '',
  person text not null,              -- the id in that institution's records
  name text not null,
  detail text not null default '',   -- class or post, to tell the choices apart
  check ((place = 'admin') = (role = 'admin'))
);
create index if not exists access_account on access (account_id, place);
-- Two numbers may open one person's panel, such as the mother's and the father's, but each only once.
alter table access drop constraint if exists access_place_role_person_key;
create unique index if not exists access_once on access (account_id, place, role, person);

-- The browser holds the token; only its keyed hash is kept here.
create table if not exists sessions (
  token_hash text primary key,
  access_id uuid not null references access on delete cascade,
  remember boolean not null,         -- outlives the browser window
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_access on sessions (access_id);

-- Wrong passwords of the last minutes, by number and by network address.
create table if not exists login_fails (
  try uuid not null,
  key text not null,
  at timestamptz not null default now()
);
create index if not exists login_fails_key on login_fails (key, at);

-- What an institution's public page is made of, as the super admin wrote it. Only what anyone may read.
create table if not exists sites (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  type text not null,
  info jsonb not null,
  campuses jsonb not null,
  updated_at timestamptz not null default now()
);

-- Pictures of those pages, as JPEG. slug is empty until the form they were added in is saved.
create table if not exists pictures (
  id uuid primary key default gen_random_uuid(),
  slug text references sites on delete cascade,
  bytes bytea not null,
  created_at timestamptz not null default now()
);
create index if not exists pictures_slug on pictures (slug);
