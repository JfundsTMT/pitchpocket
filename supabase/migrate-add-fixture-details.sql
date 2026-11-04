-- One-time migration for a project deployed before fixtures carried a
-- session type, an end time, or a location. Purely additive/relaxing —
-- safe to run with existing rows (every existing fixture already has an
-- opponent and a single match_date, so it defaults to 'competitive' with no
-- end time or location, which is exactly what it was before this).
--
-- After running this, schema.sql matches the live database again — this
-- file only exists to carry an already-deployed project forward.

alter table public.fixtures
  add column if not exists type text not null default 'competitive';

alter table public.fixtures
  add column if not exists end_date timestamptz;

alter table public.fixtures
  add column if not exists location text;

-- Training/casual sessions don't require a named opponent — only a
-- competitive match does (enforced client-side, not by the database).
alter table public.fixtures
  alter column opponent drop not null;
