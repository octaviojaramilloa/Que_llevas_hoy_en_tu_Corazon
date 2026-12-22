-- Índices para las llaves que apuntan a libros (sugerencia de los asesores de Supabase).
create index progreso_lecciones_libro_id_idx on public.progreso_lecciones (libro_id);
create index progreso_quiz_libro_id_idx on public.progreso_quiz (libro_id);
