-- ============================================================
-- SuiviClient — Full Database Schema with RLS
-- Multi-tenant: one consultant = one isolated data scope
-- Run this against a fresh Supabase project
-- ============================================================

-- Enable required extensions
create extension if not exists "pgcrypto";
create extension if not exists "pg_net";       -- for edge function triggers if needed

-- ============================================================
-- ENUMS
-- ============================================================

create type client_status as enum (
  'active',
  'pending_intake',
  'follow_up_overdue',
  'archived'
);

create type dog_sex as enum ('male', 'female');

create type reproductive_status as enum (
  'intact',
  'neutered',
  'spayed',
  'pregnant',
  'lactating'
);

create type activity_level as enum (
  'sedentary',
  'low',
  'moderate',
  'high',
  'working'
);

create type note_type as enum ('internal', 'shareable');

create type alert_severity as enum ('info', 'warning', 'urgent');

create type message_direction as enum ('consultant_to_client', 'client_to_consultant');

create type intake_form_status as enum ('pending', 'submitted');

create type reminder_type as enum ('weigh_in', 'check_in_30d', 'journal_inactivity', 'custom');

create type subscription_status as enum ('active', 'inactive', 'trial');

-- ============================================================
-- TABLE: consultant_profiles
-- One row per Supabase auth user who is a consultant
-- ============================================================

create table consultant_profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  email           text not null,
  full_name       text not null,
  business_name   text,
  phone           text,
  -- branding (Phase 5)
  logo_url        text,
  brand_color     text default '#7c3aed',
  -- subscription
  subscription_status subscription_status not null default 'trial',
  subscription_expires_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================================
-- TABLE: client_profiles
-- One row per client (dog owner). Linked to a consultant.
-- May or may not have a Supabase auth account yet.
-- ============================================================

create table client_profiles (
  id              uuid primary key default gen_random_uuid(),
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  -- Supabase auth user id — null until client completes invite
  auth_user_id    uuid references auth.users(id) on delete set null,
  full_name       text not null,
  email           text not null,
  phone           text,
  preferred_channel text,           -- 'email' | 'sms' | 'whatsapp' | 'phone'
  first_consultation_date date,
  status          client_status not null default 'pending_intake',
  notes_visible_to_client boolean not null default false,
  inactivity_threshold_days int not null default 30,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================================
-- TABLE: client_invitations
-- Secure, time-limited, single-use invite tokens
-- ============================================================

create table client_invitations (
  id              uuid primary key default gen_random_uuid(),
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  client_id       uuid not null references client_profiles(id) on delete cascade,
  email           text not null,
  token           text not null unique default encode(gen_random_bytes(32), 'hex'),
  expires_at      timestamptz not null default (now() + interval '7 days'),
  used_at         timestamptz,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- TABLE: dogs
-- One or more dogs per client
-- ============================================================

create table dogs (
  id                  uuid primary key default gen_random_uuid(),
  client_id           uuid not null references client_profiles(id) on delete cascade,
  consultant_id       uuid not null references consultant_profiles(id) on delete cascade,
  name                text not null,
  breed               text,
  sex                 dog_sex,
  date_of_birth       date,
  current_weight_kg   numeric(5,2),
  reproductive_status reproductive_status,
  activity_level      activity_level,
  living_conditions   text,
  -- medical
  known_conditions    text,
  current_medications text,
  lab_results_notes   text,
  referring_vet       text,
  -- dietary history
  prior_feeding       text,
  previous_attempts   text,
  intolerances        text,
  -- tags stored as text array
  tags                text[] not null default '{}',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ============================================================
-- TABLE: clinical_notes
-- Chronological notes per dog
-- ============================================================

create table clinical_notes (
  id              uuid primary key default gen_random_uuid(),
  dog_id          uuid not null references dogs(id) on delete cascade,
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  note_type       note_type not null default 'internal',
  content         text not null,
  note_date       date not null default current_date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================================
-- TABLE: recipes
-- Versioned recipes per dog
-- ============================================================

create table recipes (
  id              uuid primary key default gen_random_uuid(),
  dog_id          uuid not null references dogs(id) on delete cascade,
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  version         int not null default 1,
  title           text not null,
  content         text not null,
  change_reason   text,                           -- null on initial recipe
  is_published    boolean not null default false,  -- visible to client when true
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (dog_id, version)
);

-- ============================================================
-- TABLE: alert_flags
-- Prominent monitoring flags per dog
-- ============================================================

create table alert_flags (
  id              uuid primary key default gen_random_uuid(),
  dog_id          uuid not null references dogs(id) on delete cascade,
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  severity        alert_severity not null default 'info',
  content         text not null,
  is_resolved     boolean not null default false,
  resolved_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================================
-- TABLE: weight_entries
-- Weight tracking per dog
-- ============================================================

create table weight_entries (
  id              uuid primary key default gen_random_uuid(),
  dog_id          uuid not null references dogs(id) on delete cascade,
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  -- recorded_by: either client or consultant
  recorded_by_client boolean not null default false,
  weight_kg       numeric(5,2) not null,
  recorded_date   date not null default current_date,
  notes           text,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- TABLE: journal_entries
-- Client-facing digestive journal (Phase 3)
-- ============================================================

create type stool_consistency as enum ('1','2','3','4','5','6','7'); -- Bristol scale
create type appetite_level as enum ('none','poor','normal','good','excellent');
create type energy_level as enum ('lethargic','low','normal','high','hyperactive');

create table journal_entries (
  id                  uuid primary key default gen_random_uuid(),
  dog_id              uuid not null references dogs(id) on delete cascade,
  client_id           uuid not null references client_profiles(id) on delete cascade,
  consultant_id       uuid not null references consultant_profiles(id) on delete cascade,
  entry_date          date not null default current_date,
  stool_consistency   stool_consistency,
  appetite            appetite_level,
  energy              energy_level,
  free_text           text,
  created_at          timestamptz not null default now(),
  unique (dog_id, entry_date)
);

-- ============================================================
-- TABLE: messages
-- Async messaging between consultant and client (Phase 3)
-- ============================================================

create table messages (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references client_profiles(id) on delete cascade,
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  dog_id          uuid references dogs(id) on delete set null,
  direction       message_direction not null,
  content         text not null,
  read_at         timestamptz,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- TABLE: shared_documents
-- Documents published from back-office to client space (Phase 4)
-- ============================================================

create type document_type as enum ('recipe', 'summary', 'intake_form', 'lab_result', 'other');

create table shared_documents (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references client_profiles(id) on delete cascade,
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  dog_id          uuid references dogs(id) on delete set null,
  document_type   document_type not null,
  title           text not null,
  -- optional link back to source record
  recipe_id       uuid references recipes(id) on delete set null,
  note_id         uuid references clinical_notes(id) on delete set null,
  -- file stored in Supabase Storage
  storage_path    text,
  is_revoked      boolean not null default false,
  revoked_at      timestamptz,
  published_at    timestamptz not null default now(),
  created_at      timestamptz not null default now()
);

-- ============================================================
-- TABLE: intake_forms
-- Intake form templates and submissions (Phase 4)
-- ============================================================

create type intake_form_template as enum (
  'first_consultation',
  '30_day_review',
  'digestive_pathology'
);

create table intake_forms (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references client_profiles(id) on delete cascade,
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  dog_id          uuid references dogs(id) on delete set null,
  template        intake_form_template not null,
  status          intake_form_status not null default 'pending',
  -- token for unauthenticated submission (same pattern as invite)
  token           text not null unique default encode(gen_random_bytes(32), 'hex'),
  expires_at      timestamptz not null default (now() + interval '30 days'),
  responses       jsonb,
  submitted_at    timestamptz,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- TABLE: reminders
-- Configurable per-client reminders (Phase 4)
-- ============================================================

create table reminders (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references client_profiles(id) on delete cascade,
  consultant_id   uuid not null references consultant_profiles(id) on delete cascade,
  dog_id          uuid references dogs(id) on delete set null,
  reminder_type   reminder_type not null,
  is_active       boolean not null default true,
  frequency_days  int,
  next_at         timestamptz,
  last_sent_at    timestamptz,
  custom_message  text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================================
-- INDEXES
-- ============================================================

create index on client_profiles (consultant_id);
create index on client_profiles (auth_user_id);
create index on dogs (client_id);
create index on dogs (consultant_id);
create index on clinical_notes (dog_id);
create index on clinical_notes (consultant_id);
create index on recipes (dog_id);
create index on alert_flags (dog_id, is_resolved);
create index on weight_entries (dog_id, recorded_date desc);
create index on journal_entries (dog_id, entry_date desc);
create index on messages (client_id, created_at desc);
create index on shared_documents (client_id, is_revoked);
create index on client_invitations (token) where used_at is null;

-- ============================================================
-- HELPER FUNCTION: is_consultant_of_client
-- Returns true if the calling user is the consultant for a given client
-- Used inside RLS policies
-- ============================================================

create or replace function is_consultant_of_client(p_client_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from client_profiles
    where id = p_client_id
      and consultant_id = auth.uid()
  );
$$;

create or replace function is_consultant_of_dog(p_dog_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from dogs
    where id = p_dog_id
      and consultant_id = auth.uid()
  );
$$;

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- Principle: every table is locked down by default.
-- Consultants access only their own rows (consultant_id = auth.uid()).
-- Clients access only their own records (auth_user_id = auth.uid()).
-- ============================================================

-- consultant_profiles -------------------------------------------
alter table consultant_profiles enable row level security;

create policy "consultant: read own profile"
  on consultant_profiles for select
  using (id = auth.uid());

create policy "consultant: update own profile"
  on consultant_profiles for update
  using (id = auth.uid());

create policy "consultant: insert own profile"
  on consultant_profiles for insert
  with check (id = auth.uid());

-- client_profiles -----------------------------------------------
alter table client_profiles enable row level security;

create policy "consultant: full access to own clients"
  on client_profiles for all
  using (consultant_id = auth.uid());

create policy "client: read own profile"
  on client_profiles for select
  using (auth_user_id = auth.uid());

-- client_invitations --------------------------------------------
alter table client_invitations enable row level security;

create policy "consultant: manage own invitations"
  on client_invitations for all
  using (consultant_id = auth.uid());

-- Invitations are read by token lookup via a service-role edge function,
-- not directly by the client's JWT. No client SELECT policy here.

-- dogs ----------------------------------------------------------
alter table dogs enable row level security;

create policy "consultant: full access to own dogs"
  on dogs for all
  using (consultant_id = auth.uid());

create policy "client: read own dogs"
  on dogs for select
  using (
    exists (
      select 1 from client_profiles cp
      where cp.id = dogs.client_id
        and cp.auth_user_id = auth.uid()
    )
  );

-- clinical_notes ------------------------------------------------
alter table clinical_notes enable row level security;

create policy "consultant: full access to own notes"
  on clinical_notes for all
  using (consultant_id = auth.uid());

create policy "client: read shareable notes for own dogs"
  on clinical_notes for select
  using (
    note_type = 'shareable'
    and exists (
      select 1 from dogs d
      join client_profiles cp on cp.id = d.client_id
      where d.id = clinical_notes.dog_id
        and cp.auth_user_id = auth.uid()
    )
  );

-- recipes -------------------------------------------------------
alter table recipes enable row level security;

create policy "consultant: full access to own recipes"
  on recipes for all
  using (consultant_id = auth.uid());

create policy "client: read published recipes for own dogs"
  on recipes for select
  using (
    is_published = true
    and exists (
      select 1 from dogs d
      join client_profiles cp on cp.id = d.client_id
      where d.id = recipes.dog_id
        and cp.auth_user_id = auth.uid()
    )
  );

-- alert_flags ---------------------------------------------------
alter table alert_flags enable row level security;

create policy "consultant: full access to own alert flags"
  on alert_flags for all
  using (consultant_id = auth.uid());

-- Clients do not see alert flags (internal consultant tool)

-- weight_entries ------------------------------------------------
alter table weight_entries enable row level security;

create policy "consultant: full access to own weight entries"
  on weight_entries for all
  using (consultant_id = auth.uid());

create policy "client: read and insert weight entries for own dogs"
  on weight_entries for select
  using (
    exists (
      select 1 from dogs d
      join client_profiles cp on cp.id = d.client_id
      where d.id = weight_entries.dog_id
        and cp.auth_user_id = auth.uid()
    )
  );

create policy "client: insert weight entry for own dog"
  on weight_entries for insert
  with check (
    recorded_by_client = true
    and exists (
      select 1 from dogs d
      join client_profiles cp on cp.id = d.client_id
      where d.id = weight_entries.dog_id
        and cp.auth_user_id = auth.uid()
    )
  );

-- journal_entries -----------------------------------------------
alter table journal_entries enable row level security;

create policy "consultant: read own clients journal entries"
  on journal_entries for select
  using (consultant_id = auth.uid());

create policy "client: full access to own journal entries"
  on journal_entries for all
  using (
    exists (
      select 1 from client_profiles cp
      where cp.id = journal_entries.client_id
        and cp.auth_user_id = auth.uid()
    )
  );

-- messages -------------------------------------------------------
alter table messages enable row level security;

create policy "consultant: full access to own messages"
  on messages for all
  using (consultant_id = auth.uid());

create policy "client: read and insert own messages"
  on messages for select
  using (
    exists (
      select 1 from client_profiles cp
      where cp.id = messages.client_id
        and cp.auth_user_id = auth.uid()
    )
  );

create policy "client: send message"
  on messages for insert
  with check (
    direction = 'client_to_consultant'
    and exists (
      select 1 from client_profiles cp
      where cp.id = messages.client_id
        and cp.auth_user_id = auth.uid()
    )
  );

-- shared_documents -----------------------------------------------
alter table shared_documents enable row level security;

create policy "consultant: full access to own shared documents"
  on shared_documents for all
  using (consultant_id = auth.uid());

create policy "client: read non-revoked documents for own client id"
  on shared_documents for select
  using (
    is_revoked = false
    and exists (
      select 1 from client_profiles cp
      where cp.id = shared_documents.client_id
        and cp.auth_user_id = auth.uid()
    )
  );

-- intake_forms ---------------------------------------------------
alter table intake_forms enable row level security;

create policy "consultant: full access to own intake forms"
  on intake_forms for all
  using (consultant_id = auth.uid());

-- Client reads/updates intake forms by token lookup via edge function (service role).
-- No direct client JWT policy — prevents enumeration.

-- reminders ------------------------------------------------------
alter table reminders enable row level security;

create policy "consultant: full access to own reminders"
  on reminders for all
  using (consultant_id = auth.uid());

-- ============================================================
-- TRIGGER: auto-update updated_at
-- ============================================================

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_consultant_profiles_updated_at
  before update on consultant_profiles
  for each row execute function set_updated_at();

create trigger trg_client_profiles_updated_at
  before update on client_profiles
  for each row execute function set_updated_at();

create trigger trg_dogs_updated_at
  before update on dogs
  for each row execute function set_updated_at();

create trigger trg_clinical_notes_updated_at
  before update on clinical_notes
  for each row execute function set_updated_at();

create trigger trg_recipes_updated_at
  before update on recipes
  for each row execute function set_updated_at();

create trigger trg_alert_flags_updated_at
  before update on alert_flags
  for each row execute function set_updated_at();

create trigger trg_reminders_updated_at
  before update on reminders
  for each row execute function set_updated_at();

-- ============================================================
-- TRIGGER: auto-create consultant_profile after auth.users insert
-- ============================================================

create or replace function handle_new_consultant()
returns trigger
language plpgsql
security definer
as $$
begin
  -- Only create profile if role metadata says 'consultant'
  if (new.raw_user_meta_data->>'role') = 'consultant' then
    insert into consultant_profiles (id, email, full_name)
    values (
      new.id,
      new.email,
      coalesce(new.raw_user_meta_data->>'full_name', '')
    );
  end if;
  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_consultant();

-- ============================================================
-- STORAGE BUCKETS (run in Supabase dashboard or via API)
-- ============================================================
-- Bucket: 'documents'    — for shared_documents files
-- Bucket: 'avatars'      — for consultant logos
-- Bucket: 'lab-results'  — for uploaded lab results
--
-- Storage RLS (set in dashboard):
--   documents: read allowed if auth.uid() maps to client or consultant
--   avatars: read public, write only by owner
