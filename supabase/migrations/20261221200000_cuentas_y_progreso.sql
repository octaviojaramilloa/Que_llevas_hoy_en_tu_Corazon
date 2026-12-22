-- Fase 3: cuentas y progreso.
-- Cada persona solo puede leer y cambiar SU perfil y SU progreso (RLS con auth.uid()).
-- Nada de esto es público: la clave pública sin sesión (anon) no tiene ningún permiso.
-- Al borrar la cuenta (auth.users) se borra todo lo suyo en cascada.

-- 1) Perfil. Nombres, apellidos y correo son obligatorios; lo demás es opcional.
--    Parroquia y comunidad son datos sensibles (Ley 1581 de 2012): siempre opcionales.
--    Sin autorización expresa no se guarda el perfil (check acepta_tratamiento_datos).
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombres text not null check (char_length(btrim(nombres)) between 1 and 80),
  apellidos text not null check (char_length(btrim(apellidos)) between 1 and 80),
  correo text not null check (char_length(correo) between 3 and 254),
  celular text check (celular is null or celular ~ '^\+?[0-9 ]{7,20}$'),
  ciudad text check (ciudad is null or char_length(ciudad) between 1 and 80),
  parroquia text check (parroquia is null or char_length(parroquia) between 1 and 120),
  comunidad text check (comunidad is null or char_length(comunidad) between 1 and 120),
  acepta_tratamiento_datos boolean not null check (acepta_tratamiento_datos),
  fecha_aceptacion timestamptz not null default now(),
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);

comment on table public.perfiles is
  'Perfil de cada cuenta. Solo lo ve y lo cambia su dueño. Parroquia y comunidad son datos sensibles.';

-- 2) Pasos del Camino que la persona marcó como hechos. Se guarda el libro y el número del paso
--    (no el id de la lección), porque `npm run sembrar` vuelve a crear las lecciones con ids nuevos.
create table public.progreso_lecciones (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  libro_id smallint not null references public.libros (id) on delete cascade,
  leccion_orden smallint not null check (leccion_orden between 1 and 100),
  completada_en timestamptz not null default now(),
  primary key (usuario_id, libro_id, leccion_orden)
);

-- 3) Quiz: el mejor puntaje y el último, por libro.
create table public.progreso_quiz (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  libro_id smallint not null references public.libros (id) on delete cascade,
  total smallint not null check (total between 1 and 100),
  mejor_puntaje smallint not null check (mejor_puntaje between 0 and total),
  mejor_en timestamptz not null default now(),
  ultimo_puntaje smallint not null check (ultimo_puntaje between 0 and total),
  ultimo_en timestamptz not null default now(),
  primary key (usuario_id, libro_id)
);

-- 4) Permisos: solo personas con sesión (authenticated); nunca anon.
alter table public.perfiles enable row level security;
alter table public.progreso_lecciones enable row level security;
alter table public.progreso_quiz enable row level security;

revoke all on public.perfiles, public.progreso_lecciones, public.progreso_quiz
  from public, anon, authenticated;
grant select, insert, delete on public.perfiles to authenticated;
-- Al editar, solo los datos personales: la fecha de autorización y el correo no se cambian a mano.
grant update (nombres, apellidos, celular, ciudad, parroquia, comunidad)
  on public.perfiles to authenticated;
grant select, insert, delete on public.progreso_lecciones to authenticated;
grant select on public.progreso_quiz to authenticated;
grant all on public.perfiles, public.progreso_lecciones, public.progreso_quiz to service_role;

create policy "cada_uno_su_perfil" on public.perfiles
  for all to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- El progreso solo se guarda si la persona ya autorizó el tratamiento de datos (tiene perfil).
create policy "cada_uno_su_progreso_de_lecciones" on public.progreso_lecciones
  for all to authenticated
  using ((select auth.uid()) = usuario_id)
  with check (
    (select auth.uid()) = usuario_id
    and exists (select 1 from public.perfiles p where p.id = (select auth.uid()))
  );

create policy "cada_uno_su_progreso_de_quiz" on public.progreso_quiz
  for select to authenticated
  using ((select auth.uid()) = usuario_id);

-- 5) Guardar un resultado de quiz: actualiza el último y, si es mejor, el mejor.
--    Corre como dueño (security definer) porque la persona no puede escribir esa tabla
--    directamente; por eso usa siempre auth.uid() y nunca un id que venga de afuera.
create function public.guardar_quiz(p_libro_id smallint, p_puntaje smallint, p_total smallint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usuario uuid := auth.uid();
begin
  if v_usuario is null then
    raise exception 'Hace falta iniciar sesión';
  end if;
  if not exists (select 1 from public.perfiles p where p.id = v_usuario) then
    raise exception 'Primero completa tu perfil';
  end if;
  if p_total < 1 or p_puntaje < 0 or p_puntaje > p_total then
    raise exception 'Puntaje no válido';
  end if;
  insert into public.progreso_quiz as q
    (usuario_id, libro_id, total, mejor_puntaje, mejor_en, ultimo_puntaje, ultimo_en)
  values (v_usuario, p_libro_id, p_total, p_puntaje, now(), p_puntaje, now())
  on conflict (usuario_id, libro_id) do update set
    total = excluded.total,
    ultimo_puntaje = excluded.ultimo_puntaje,
    ultimo_en = now(),
    mejor_puntaje = case
      when excluded.ultimo_puntaje >= q.mejor_puntaje or q.total <> excluded.total
        then excluded.ultimo_puntaje else q.mejor_puntaje end,
    mejor_en = case
      when excluded.ultimo_puntaje >= q.mejor_puntaje or q.total <> excluded.total
        then now() else q.mejor_en end;
end;
$$;

comment on function public.guardar_quiz is
  'Guarda el resultado del quiz de la persona con sesión. Solo escribe filas con su propio id.';

revoke all on function public.guardar_quiz(smallint, smallint, smallint) from public, anon;
grant execute on function public.guardar_quiz(smallint, smallint, smallint) to authenticated;

-- 6) Fecha de última modificación del perfil.
create function public.tocar_actualizado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado := now();
  return new;
end;
$$;

create trigger perfiles_actualizado
  before update on public.perfiles
  for each row execute function public.tocar_actualizado();
