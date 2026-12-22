-- guardar_quiz corre con los permisos de la persona (security invoker), no como dueño.
-- Para eso la persona puede insertar y actualizar SU fila de progreso_quiz, solo si tiene perfil.
alter function public.guardar_quiz(smallint, smallint, smallint) security invoker;

grant insert, update on public.progreso_quiz to authenticated;

create policy "cada_uno_guarda_su_quiz" on public.progreso_quiz
  for insert to authenticated
  with check (
    (select auth.uid()) = usuario_id
    and exists (select 1 from public.perfiles p where p.id = (select auth.uid()))
  );

create policy "cada_uno_actualiza_su_quiz" on public.progreso_quiz
  for update to authenticated
  using ((select auth.uid()) = usuario_id)
  with check ((select auth.uid()) = usuario_id);

comment on function public.guardar_quiz is
  'Guarda el resultado del quiz de la persona con sesión (con sus propios permisos y su propio id).';
