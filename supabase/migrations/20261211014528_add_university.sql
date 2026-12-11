-- Universidad de la sesión. Nullable para las filas que ya existían.
-- La lista de universidades vive en el código (src/lib/universities.ts), no en la base.
alter table public.study_sessions add column university text;

create index study_sessions_university_idx on public.study_sessions (university);
