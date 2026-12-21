# INFORME DE CALIDAD – 2026-12-21 – Fase 1 de "Estudiar la Biblia" (cimientos)

Hecho sin el visto bueno previo del dueño, por pedido expreso suyo ("hazlo solo, más adelante lo
valido"). Todo queda en la rama `migracion-nextjs`; la app publicada en Render no cambió.

## ✅ Lo que salió bien

- **Base de datos** (migración `20261221140000_estudiar_contenido.sql`): catálogo de los 73 libros
  católicos y 8 tablas de contenido (ficha, libro en breve, preguntas de grupo, conexiones, temas,
  camino, quiz). Llaves foráneas, restricciones (por ejemplo, la respuesta correcta del quiz tiene
  que existir) y estado `borrador_ia → en_revision → aprobado` en todo lo escrito por IA.
- **Contenido del prototipo** pasado a archivos JSON (`data/estudiar/`) y cargado con
  `npm run sembrar`: 12 libros, 94 cajas de ficha, 40 conexiones, 62 pasos de camino, 63 preguntas.
  El script se puede repetir sin duplicar nada, y se niega a pisar contenido ya revisado.
- **Pantallas**: inicio con los 73 libros por grupos (12 con contenido, el resto "Pronto"), y cada
  libro con 4 pestañas (Ficha, Mapa, Camino, Quiz). Las 48 páginas de libros se preparan de antemano
  al compilar, así que abren rápido. El quiz se probó tocando respuestas: avisa si acertaste, lleva
  la cuenta y permite repetir.
- **Modo claro y oscuro** en toda la app (también "Hablando con Dios"), según la configuración del
  celular. Todos los textos del modo oscuro cumplen el contraste mínimo 4,5:1.
- **Celular de 360 px**: revisado con capturas; nada se sale de la pantalla.
- `npm run chequeo`: 0 fallas. 37 pruebas automáticas (16 nuevas: 73 libros, deuterocanónicos,
  capítulos, quiz, que ningún borrador se muestre como aprobado, que no haya HTML ni citas textuales).

## ⚠️ Lo que se debe mejorar

- **Media – Velocidad en Lighthouse (80–87, meta 90).** El tiempo bloqueado (unos 0,65 s) es igual
  en la página de inicio de "Hablando con Dios", que no se tocó, y en este computador la nota varió
  entre 77 y 93 durante el día. Hay que medir en Vercel antes de decidir si hay que optimizar.
- **Media – Textos bíblicos del prototipo NO se usaron.** Las citas textuales de las conexiones y de
  algunos "Versículo clave" no dicen de qué edición salen; por la regla del dueño se quitaron y solo
  quedan las direcciones ("Gn 1,1"). Volverán con la edición elegida (Fase 5).
- **Media – Una página que no existe** (por ejemplo `/estudiar/isaias`) muestra "No encontramos esta
  página", pero con código 200 en vez de 404. Es el comportamiento documentado de Next.js 16 con
  páginas que se envían por partes; no afecta a la persona.
- **Baja – Por tema** aparece como "Pronto" (es Fase 2). Tampoco hay todavía gráfico de arcos ni
  línea de épocas de Eclesiástico (Fase 2) ni progreso guardado del camino (Fase 3, con cuentas).
- **Baja – Revisar con el sacerdote** dos decisiones de clasificación que tomé siguiendo al
  prototipo: toda conexión "Lo cumple" se marca como "Lectura de la Tradición (no es dogma)", y los
  textos de "El libro en breve" de Eclesiástico los armé con frases del propio prototipo.
- **Baja – Copias de seguridad.** El contenido se puede reconstruir siempre con `npm run sembrar`
  (los archivos están en git). Falta revisar qué copias automáticas incluye el plan gratis de
  Supabase y escribir el plan para los datos de usuarios (Fase 3).

## 🔒 Seguridad

- RLS activado en las 11 tablas, todas con política explícita. Probado con la clave pública: puede
  **leer** el contenido de estudio y **no puede** cambiar ni agregar nada ("permission denied"), ni
  leer las tablas internas de "Hablando con Dios".
- La app lee el contenido con la clave **pública** (mínimo permiso). La clave secreta solo la usa el
  script de siembra, en tu computador.
- Asesores de seguridad y rendimiento de Supabase: 0 avisos.
- El contenido se muestra sin interpretar HTML (no hay forma de que se cuele código en la página).
- `npm audit`: 0 vulnerabilidades. Sin secretos en el código.

## 🏗️ Cimientos y paredes

- Base de datos: llaves, restricciones e índice en la única llave foránea que no tenía uno.
- Estructura: datos en `src/lib/estudiar/` (un solo lugar para nombres, colores y estados),
  pantallas en `src/app/estudiar/`, piezas reutilizables en `src/components/estudiar/`.
- Accesibilidad 100 en las tres páginas medidas. Botones y cajas de 44 px o más; las cajas se abren
  con el teclado y con lector de pantalla.

## 👉 Qué te recomiendo hacer ahora

1. Iniciar sesión en Vercel (`! vercel login`) para publicar y probar en tu celular.
2. Abrir un libro (por ejemplo Eclesiástico) y revisar la ficha, el mapa, el camino y el quiz.
3. Mostrarle al sacerdote el contenido: todo sigue marcado "Borrador IA · Por revisar".

**Explicado fácil:** ya existe la sección "Estudiar la Biblia" con los 73 libros; 12 de ellos se
pueden abrir y tienen ficha, mapa, camino y quiz. El contenido vive en la base de datos, protegido
para que nadie lo cambie desde afuera, y se muestra como borrador hasta que lo apruebe una persona.
Para verlo en tu celular falta publicarlo en Vercel, y para eso necesitas iniciar sesión.
