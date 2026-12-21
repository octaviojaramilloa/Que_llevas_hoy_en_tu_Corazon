import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { obtenerClientePublico } from "@/lib/supabase/publico";
import type { Database } from "@/types/database";
import { bloquesSchema } from "./bloques-esquema";
import { type GrupoLibro, type LibroCatalogo, type LibroCompleto, type Tema } from "./modelos";
import { sinParejasRepetidas } from "./temas";

// Lectura del contenido de estudio desde Supabase, con la clave pública. El resultado se guarda en
// caché (cambia poco: solo cuando se siembra o, en la Fase 4, cuando un revisor aprueba algo).
// La etiqueta "estudiar" permite renovarlo a pedido con revalidateTag("estudiar").

type FilaLibro = Database["public"]["Tables"]["libros"]["Row"];

function aLibro(fila: FilaLibro, conContenido: ReadonlySet<number>): LibroCatalogo {
  return {
    id: fila.id,
    slug: fila.slug,
    nombre: fila.nombre,
    abreviatura: fila.abreviatura,
    testamento: fila.testamento === "NT" ? "NT" : "AT",
    grupo: fila.grupo as GrupoLibro,
    esDeuterocanonico: fila.es_deuterocanonico,
    capitulos: fila.capitulos,
    subtitulo: fila.subtitulo,
    notaNumeracion: fila.nota_numeracion,
    tieneContenido: conContenido.has(fila.id),
  };
}

function exigir<T>(
  resultado: { data: T | null; error: { message: string } | null },
  que: string,
): T {
  if (resultado.error || resultado.data === null) {
    throw new Error(`No se pudo leer ${que}: ${resultado.error?.message ?? "sin datos"}`);
  }
  return resultado.data;
}

/** Los 73 libros en orden canónico, marcando cuáles ya tienen contenido. */
export async function obtenerCatalogo(): Promise<LibroCatalogo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("estudiar");

  const db = obtenerClientePublico();
  const [libros, fichas] = await Promise.all([
    db.from("libros").select("*").order("id"),
    db.from("ficha_cajas").select("libro_id"),
  ]);
  const conContenido = new Set(exigir(fichas, "las fichas").map((f) => f.libro_id));
  return exigir(libros, "los libros").map((l) => aLibro(l, conContenido));
}

/** Todo lo de un libro (las cuatro pestañas), o null si no existe o aún no tiene contenido. */
export async function obtenerLibro(slug: string): Promise<LibroCompleto | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("estudiar");

  const db = obtenerClientePublico();
  const fila = exigir(await db.from("libros").select("*").eq("slug", slug).limit(1), "el libro")[0];
  if (!fila) return null;

  const id = fila.id;
  const [ficha, grupo, breve, conexiones, camino, quiz] = await Promise.all([
    db.from("ficha_cajas").select("*").eq("libro_id", id).order("orden"),
    db.from("preguntas_grupo").select("*").eq("libro_id", id).order("orden"),
    db.from("libro_breve").select("*").eq("libro_id", id).limit(1),
    db.from("conexiones").select("*").eq("libro_id", id).order("orden"),
    db.from("lecciones").select("*").eq("libro_id", id).order("orden"),
    db.from("quiz_preguntas").select("*").eq("libro_id", id).order("orden"),
  ]);
  const cajas = exigir(ficha, "la ficha");
  if (cajas.length === 0) return null;
  const filaBreve = exigir(breve, "el libro en breve")[0];

  return {
    libro: aLibro(fila, new Set([id])),
    ficha: cajas.map((c) => ({
      orden: c.orden,
      titulo: c.titulo,
      // Se valida aunque venga de nuestra propia base: si algo está mal, se ve el error y no una
      // pantalla rota.
      bloques: bloquesSchema.parse(c.contenido),
      estado: c.estado,
    })),
    preguntasGrupo: exigir(grupo, "las preguntas").map((p) => ({
      texto: p.texto,
      estado: p.estado,
    })),
    breve: filaBreve
      ? {
          tipo: filaBreve.tipo,
          epoca: filaBreve.epoca,
          participantes: filaBreve.participantes,
          ensenanzas: filaBreve.ensenanzas,
          estado: filaBreve.estado,
        }
      : null,
    conexiones: exigir(conexiones, "las conexiones").map((c) => ({
      orden: c.orden,
      desde: c.desde_ref,
      hasta: c.hasta_ref,
      tipo: c.tipo,
      nota: c.nota,
      esLecturaDeTradicion: c.es_lectura_de_tradicion,
      estado: c.estado,
    })),
    camino: exigir(camino, "el camino").map((l) => ({
      orden: l.orden,
      titulo: l.titulo,
      referencias: l.referencias,
      idea: l.idea,
      pregunta: l.pregunta,
      oracion: l.oracion,
      estado: l.estado,
    })),
    quiz: exigir(quiz, "el quiz").map((q) => ({
      orden: q.orden,
      enunciado: q.enunciado,
      opciones: q.opciones,
      correcta: q.correcta,
      explicacion: q.explicacion,
      estado: q.estado,
    })),
  };
}

/** Los temas de "Por tema", cada uno con sus conexiones de varios libros. */
export async function obtenerTemas(): Promise<Tema[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("estudiar");

  const db = obtenerClientePublico();
  const filas = exigir(
    await db
      .from("temas")
      .select(
        "slug, nombre, estado, tema_conexiones(conexiones(orden, desde_ref, hasta_ref, tipo, nota, es_lectura_de_tradicion, estado, libros(id, slug, nombre)))",
      )
      .order("id"),
    "los temas",
  );

  return filas.map((t) => ({
    slug: t.slug,
    nombre: t.nombre,
    estado: t.estado,
    conexiones: sinParejasRepetidas(
      t.tema_conexiones
        .flatMap(({ conexiones: c }) =>
          c && c.libros
            ? [
                {
                  orden: c.orden,
                  desde: c.desde_ref,
                  hasta: c.hasta_ref,
                  tipo: c.tipo,
                  nota: c.nota,
                  esLecturaDeTradicion: c.es_lectura_de_tradicion,
                  estado: c.estado,
                  libro: c.libros,
                },
              ]
            : [],
        )
        .sort((a, b) => a.libro.id - b.libro.id || a.orden - b.orden),
    ),
  }));
}

/** Un tema, o null si no existe. */
export async function obtenerTema(slug: string): Promise<Tema | null> {
  return (await obtenerTemas()).find((t) => t.slug === slug) ?? null;
}
