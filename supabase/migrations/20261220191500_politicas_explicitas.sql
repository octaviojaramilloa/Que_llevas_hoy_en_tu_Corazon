-- Regla del proyecto: toda tabla tiene RLS activado CON política explícita. Estas dos tablas son
-- solo para el servidor (rol service_role, que no pasa por RLS), así que la política deja por
-- escrito que nadie que entre desde la API pública (anónimo o con sesión) puede leer ni escribir.

create policy "nadie_desde_la_api" on public.uso_mensajes
  as restrictive for all to anon, authenticated
  using (false) with check (false);

create policy "nadie_desde_la_api" on public.estadisticas_temas
  as restrictive for all to anon, authenticated
  using (false) with check (false);
