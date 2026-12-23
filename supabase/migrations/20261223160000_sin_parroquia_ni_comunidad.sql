-- Decisión del dueño (2026-12-23): no se piden parroquia ni comunidad (eran datos sensibles).
alter table public.perfiles drop column parroquia, drop column comunidad;
alter table public.registros_pendientes drop column parroquia, drop column comunidad;

comment on table public.perfiles is
  'Perfil de cada cuenta. Solo lo ve y lo cambia su dueño.';

-- La política promete borrar los registros sin confirmar a las 24 horas: también el correo que
-- queda en el sistema de cuentas. Solo toca cuentas que nunca confirmaron ni entraron.
select cron.schedule(
  'borrar_correos_sin_confirmar',
  '12 * * * *',
  $$delete from auth.users
    where email_confirmed_at is null
      and last_sign_in_at is null
      and greatest(created_at, confirmation_sent_at) < now() - interval '24 hours'$$
);
