-- Registro con el formulario primero: los datos esperan aquí hasta que la persona confirme su correo.
-- Al confirmar pasan a `perfiles` y se borran de aquí. Si nadie confirma, se borran a las 24 horas.
-- Solo la usa el servidor (service_role). Parroquia y comunidad son datos sensibles (Ley 1581).
create table public.registros_pendientes (
  correo text primary key check (char_length(correo) between 3 and 254),
  nombres text not null check (char_length(btrim(nombres)) between 1 and 80),
  apellidos text not null check (char_length(btrim(apellidos)) between 1 and 80),
  celular text check (celular is null or celular ~ '^\+?[0-9 ]{7,20}$'),
  ciudad text check (ciudad is null or char_length(ciudad) between 1 and 80),
  parroquia text check (parroquia is null or char_length(parroquia) between 1 and 120),
  comunidad text check (comunidad is null or char_length(comunidad) between 1 and 120),
  acepta_tratamiento_datos boolean not null check (acepta_tratamiento_datos),
  creado timestamptz not null default now()
);

comment on table public.registros_pendientes is
  'Formularios de registro sin confirmar. Solo el servidor. Se borran al confirmar o a las 24 horas.';

create index registros_pendientes_creado on public.registros_pendientes (creado);

alter table public.registros_pendientes enable row level security;
revoke all on public.registros_pendientes from public, anon, authenticated;
grant all on public.registros_pendientes to service_role;

create policy "nadie_desde_la_api" on public.registros_pendientes
  as restrictive for all to anon, authenticated
  using (false) with check (false);

-- Limpieza automática cada hora.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule(
  'borrar_registros_pendientes',
  '7 * * * *',
  $$delete from public.registros_pendientes where creado < now() - interval '24 hours'$$
);
