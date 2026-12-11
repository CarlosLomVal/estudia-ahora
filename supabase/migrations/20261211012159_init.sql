-- Estudia con alguien ahora: sesiones de estudio y participantes

-- ===== Tablas =====

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  display_name text not null,
  subject text not null,
  place text not null,
  ends_at timestamptz not null,
  note text,
  created_at timestamptz not null default now()
);

comment on column public.study_sessions.subject is 'La materia que se está estudiando';
comment on column public.study_sessions.place is 'Dónde, por ejemplo "Biblioteca, segundo piso"';
comment on column public.study_sessions.ends_at is 'Hasta qué hora dura la sesión';

create index study_sessions_user_id_idx on public.study_sessions (user_id);
create index study_sessions_ends_at_idx on public.study_sessions (ends_at);

create table public.session_participants (
  session_id uuid not null references public.study_sessions on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  display_name text not null,
  joined_at timestamptz not null default now(),
  primary key (session_id, user_id)
);

create index session_participants_user_id_idx on public.session_participants (user_id);

-- ===== Permisos (los usuarios anónimos también usan el rol authenticated) =====

revoke all on public.study_sessions, public.session_participants from anon;
grant select, insert, delete on public.study_sessions, public.session_participants to authenticated;

-- ===== RLS =====

alter table public.study_sessions enable row level security;
alter table public.session_participants enable row level security;

-- study_sessions
create policy "Usuarios autenticados pueden ver las sesiones"
  on public.study_sessions for select
  to authenticated
  using (true);

create policy "Solo puedes crear sesiones con tu propio user_id"
  on public.study_sessions for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "Solo puedes borrar tus propias sesiones"
  on public.study_sessions for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- session_participants
create policy "Usuarios autenticados pueden ver los participantes"
  on public.session_participants for select
  to authenticated
  using (true);

create policy "Solo puedes unirte con tu propio user_id"
  on public.session_participants for insert
  to authenticated
  with check (user_id = (select auth.uid()));

create policy "Solo puedes salirte tú mismo"
  on public.session_participants for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ===== Realtime =====

alter table public.study_sessions replica identity full;
alter table public.session_participants replica identity full;

alter publication supabase_realtime add table public.study_sessions, public.session_participants;
