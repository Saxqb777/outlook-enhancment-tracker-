-- The Lead desk: what changed since a Lead last looked, who was asked for an update, and which Lead is on a case right now.
alter table users add column if not exists desk_seen_at timestamptz;
alter table users add column if not exists desk_prev_at timestamptz;

create table if not exists lead_nudges (
  id bigint generated always as identity primary key,
  point_id bigint not null references points(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists lead_nudges_point_idx on lead_nudges (point_id, created_at desc);

create table if not exists case_views (
  case_id bigint not null references cases(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (case_id, user_id)
);
