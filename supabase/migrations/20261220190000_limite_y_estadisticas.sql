-- Paso 0: límite de 5 mensajes por día y contador de uso, guardados en la base en vez de en la
-- memoria del servidor (en Vercel la memoria no dura entre peticiones).
--
-- Seguridad: RLS activado en las dos tablas y SIN políticas, así que ni visitantes anónimos ni
-- usuarios con sesión pueden leer ni escribir nada. Solo el servidor de la app, con la clave
-- secreta (rol service_role), puede usarlas, y únicamente a través de las funciones de abajo.

-- 1) Límite de mensajes por persona. "clave" es la IP cifrada (HMAC); la IP real nunca se guarda.
create table public.uso_mensajes (
  clave text primary key check (char_length(clave) between 32 and 128),
  desde timestamptz not null default now(),
  cantidad integer not null default 0 check (cantidad >= 0)
);
comment on table public.uso_mensajes is
  'Conteo de mensajes por IP cifrada, ventana de 24 h desde el primer mensaje. No guarda IPs reales.';

-- 2) Contador de uso por tema. El total es la suma de todos los temas.
create table public.estadisticas_temas (
  tema text primary key check (char_length(tema) between 1 and 200),
  cantidad bigint not null default 0 check (cantidad >= 0),
  actualizado timestamptz not null default now()
);
comment on table public.estadisticas_temas is
  'Cuántos mensajes se respondieron por tema. No guarda nada de lo que escribe la persona.';

alter table public.uso_mensajes enable row level security;
alter table public.estadisticas_temas enable row level security;

revoke all on public.uso_mensajes, public.estadisticas_temas from public, anon, authenticated;
grant select, insert, update, delete on public.uso_mensajes, public.estadisticas_temas to service_role;

-- 3) Consume un mensaje de forma atómica (sin carreras si llegan dos a la vez).
--    Devuelve si se permite y cuántos lleva en la ventana actual de 24 horas.
create function public.consumir_mensaje(p_clave text, p_limite integer)
returns table (permitido boolean, usados integer)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_fila public.uso_mensajes%rowtype;
begin
  if p_limite < 1 then
    raise exception 'p_limite debe ser al menos 1';
  end if;

  insert into public.uso_mensajes (clave, desde, cantidad)
  values (p_clave, now(), 0)
  on conflict (clave) do nothing;

  select * into v_fila from public.uso_mensajes where clave = p_clave for update;

  -- Pasaron más de 24 h desde el primer mensaje: empieza una ventana nueva.
  if v_fila.desde < now() - interval '24 hours' then
    update public.uso_mensajes set desde = now(), cantidad = 1 where clave = p_clave;
    return query select true, 1;
    return;
  end if;

  if v_fila.cantidad >= p_limite then
    return query select false, v_fila.cantidad;
    return;
  end if;

  update public.uso_mensajes set cantidad = cantidad + 1 where clave = p_clave;
  return query select true, v_fila.cantidad + 1;
end;
$$;

-- 4) Suma uno al contador del tema.
create function public.registrar_uso(p_tema text)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.estadisticas_temas (tema, cantidad, actualizado)
  values (p_tema, 1, now())
  on conflict (tema) do update
    set cantidad = public.estadisticas_temas.cantidad + 1,
        actualizado = now();
$$;

-- 5) Para el chequeo de calidad: lista las tablas del esquema public y si tienen RLS y políticas.
create function public.chequeo_rls()
returns table (tabla text, rls_activo boolean, politicas integer)
language sql
stable
security definer
set search_path = ''
as $$
  select c.relname::text,
         c.relrowsecurity,
         (select count(*)::integer from pg_catalog.pg_policies p
           where p.schemaname = 'public' and p.tablename = c.relname)
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p')
  order by 1;
$$;

revoke all on function public.consumir_mensaje(text, integer) from public, anon, authenticated;
revoke all on function public.registrar_uso(text) from public, anon, authenticated;
revoke all on function public.chequeo_rls() from public, anon, authenticated;
grant execute on function public.consumir_mensaje(text, integer) to service_role;
grant execute on function public.registrar_uso(text) to service_role;
grant execute on function public.chequeo_rls() to service_role;

-- 6) Cierra las advertencias del asesor de seguridad: la función que Supabase creó para activar RLS
--    automáticamente no debe poder llamarse desde la API. El disparador de eventos sigue funcionando.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
