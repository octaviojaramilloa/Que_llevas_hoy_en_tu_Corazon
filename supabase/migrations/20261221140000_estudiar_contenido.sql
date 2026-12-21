-- Fase 1 de "Estudiar la Biblia": tablas del contenido de estudio (fichas, conexiones, camino y
-- quiz). Ver el documento de requisitos, secciones 4 y 7.
--
-- Reglas que esta migración deja escritas en la base:
--   * La Biblia católica: 73 libros (46 AT + 27 NT). La tabla "libros" es el catálogo completo.
--   * Todo contenido escrito por IA tiene estado: borrador_ia → en_revision → aprobado.
--   * Aquí NO hay texto bíblico: solo direcciones como "Sir 24,3". El texto vendrá de una edición
--     católica en la Fase 5 (capa intercambiable).
--
-- Seguridad: RLS activado en todas las tablas. Cualquiera (anónimo o con sesión) puede LEER el
-- contenido, porque es material de estudio público y gratuito; la app muestra "Borrador IA"
-- mientras no esté aprobado. NADIE puede escribir desde la API pública: solo el script de siembra,
-- con la clave secreta (rol service_role). En la Fase 4 los revisores podrán cambiar estados.

create type public.estado_contenido as enum ('borrador_ia', 'en_revision', 'aprobado');
create type public.tipo_conexion as enum ('dice_lo_mismo', 'lo_completa', 'lo_cumple', 'lo_contrasta');

-- 1) Catálogo de los 73 libros. "id" es el orden canónico (1 = Génesis … 73 = Apocalipsis).
create table public.libros (
  id smallint primary key check (id between 1 and 73),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,40}$'),
  nombre text not null check (char_length(nombre) between 1 and 80),
  abreviatura text not null unique check (char_length(abreviatura) between 1 and 8),
  testamento text not null check (testamento in ('AT', 'NT')),
  grupo text not null check (grupo in (
    'pentateuco', 'historicos', 'sapienciales', 'profeticos',
    'evangelios', 'hechos', 'cartas', 'apocalipsis'
  )),
  es_deuterocanonico boolean not null default false,
  capitulos smallint not null check (capitulos between 1 and 150),
  subtitulo text check (char_length(subtitulo) <= 160),
  -- La Biblia de Jerusalén y la Vulgata numeran distinto algunos libros (Salmos, Joel, Malaquías,
  -- Ester). Aquí se explica en palabras sencillas; la tabla de equivalencias llega en la Fase 5.
  nota_numeracion text check (char_length(nota_numeracion) <= 600),
  check (testamento = 'AT' or not es_deuterocanonico)
);
comment on table public.libros is 'Los 73 libros de la Biblia católica, en orden canónico.';

-- 2) Ficha del libro: cajas desplegables. Orden 0 = caja opcional ("Lo encuentras con dos
--    nombres", "Ojo: la numeración…"); 1 a 7 = las siete cajas fijas.
create table public.ficha_cajas (
  id bigint generated always as identity primary key,
  libro_id smallint not null references public.libros (id) on delete cascade,
  orden smallint not null check (orden between 0 and 7),
  titulo text not null check (char_length(titulo) between 1 and 120),
  -- Bloques de contenido validados por la app: [{"tipo":"p"|"nota"|"refs", ...}].
  contenido jsonb not null check (jsonb_typeof(contenido) = 'array' and jsonb_array_length(contenido) > 0),
  estado public.estado_contenido not null default 'borrador_ia',
  unique (libro_id, orden)
);

-- 3) "El libro en breve" (pestaña Mapa).
create table public.libro_breve (
  libro_id smallint primary key references public.libros (id) on delete cascade,
  tipo text not null check (char_length(tipo) between 1 and 200),
  epoca text not null check (char_length(epoca) between 1 and 400),
  participantes text not null check (char_length(participantes) between 1 and 400),
  ensenanzas text[] not null check (cardinality(ensenanzas) between 1 and 12),
  estado public.estado_contenido not null default 'borrador_ia'
);

-- 4) Pregunta para conversar en grupo (al final de la ficha).
create table public.preguntas_grupo (
  id bigint generated always as identity primary key,
  libro_id smallint not null references public.libros (id) on delete cascade,
  orden smallint not null check (orden >= 1),
  texto text not null check (char_length(texto) between 1 and 600),
  estado public.estado_contenido not null default 'borrador_ia',
  unique (libro_id, orden)
);

-- 5) Conexiones entre pasajes. Solo direcciones ("desde" y "hasta"); los textos de los dos
--    pasajes llegan con la edición elegida (Fase 5).
create table public.conexiones (
  id bigint generated always as identity primary key,
  libro_id smallint not null references public.libros (id) on delete cascade,
  orden smallint not null check (orden >= 1),
  desde_ref text not null check (char_length(desde_ref) between 3 and 60),
  hasta_ref text not null check (char_length(hasta_ref) between 3 and 60),
  tipo public.tipo_conexion not null,
  nota text not null check (char_length(nota) between 1 and 1200),
  -- Regla 5 del documento: una lectura de la Tradición no es dogma, y la app lo dice.
  es_lectura_de_tradicion boolean not null default false,
  estado public.estado_contenido not null default 'borrador_ia',
  unique (libro_id, orden)
);

-- 6) Temas ("Por tema") y qué conexiones los forman.
create table public.temas (
  id smallint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  nombre text not null unique check (char_length(nombre) between 1 and 120),
  estado public.estado_contenido not null default 'borrador_ia'
);

create table public.tema_conexiones (
  tema_id smallint not null references public.temas (id) on delete cascade,
  conexion_id bigint not null references public.conexiones (id) on delete cascade,
  primary key (tema_id, conexion_id)
);

-- 7) Camino: pasos con idea, pregunta y oración.
create table public.lecciones (
  id bigint generated always as identity primary key,
  libro_id smallint not null references public.libros (id) on delete cascade,
  orden smallint not null check (orden >= 1),
  titulo text not null check (char_length(titulo) between 1 and 160),
  referencias text[] not null check (cardinality(referencias) between 1 and 8),
  idea text not null check (char_length(idea) between 1 and 1200),
  pregunta text not null check (char_length(pregunta) between 1 and 600),
  oracion text not null check (char_length(oracion) between 1 and 600),
  estado public.estado_contenido not null default 'borrador_ia',
  unique (libro_id, orden)
);

-- 8) Quiz: una pregunta con 2 a 6 opciones y la posición de la correcta (empieza en 0).
create table public.quiz_preguntas (
  id bigint generated always as identity primary key,
  libro_id smallint not null references public.libros (id) on delete cascade,
  orden smallint not null check (orden >= 1),
  enunciado text not null check (char_length(enunciado) between 1 and 400),
  opciones text[] not null check (cardinality(opciones) between 2 and 6),
  correcta smallint not null check (correcta >= 0),
  explicacion text not null check (char_length(explicacion) between 1 and 1200),
  estado public.estado_contenido not null default 'borrador_ia',
  unique (libro_id, orden),
  check (correcta < cardinality(opciones))
);

-- Índices de las llaves foráneas que no quedan cubiertas por un "unique" que empiece por ellas.
create index tema_conexiones_conexion_idx on public.tema_conexiones (conexion_id);

-- Seguridad por filas: activada en todas, lectura pública explícita y ninguna escritura.
do $$
declare
  t text;
begin
  foreach t in array array[
    'libros', 'ficha_cajas', 'libro_breve', 'preguntas_grupo', 'conexiones',
    'temas', 'tema_conexiones', 'lecciones', 'quiz_preguntas'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
    execute format(
      'create policy "lectura_publica" on public.%I for select to anon, authenticated using (true)', t
    );
  end loop;
end;
$$;

-- El script de siembra (service_role) necesita los contadores de las columnas "identity".
grant usage, select on all sequences in schema public to service_role;
