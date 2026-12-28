# Historial de sesiones — Un momento con la Palabra

Changelog en español plano, sesión por sesión. El detalle técnico completo vive en los commits de
git; aquí queda el resumen legible de qué se hizo, por qué, y qué problemas salieron en el camino.

---

## Génesis: pestaña «Personajes» — 2026-12-28

20 personajes de Génesis, agrupados en las mismas cuatro partes del mapa, con quién fue, su historia,
su familia y sus citas. Están en `data/estudiar/personajes/genesis.json`: son **borrador de IA**,
falta cotejarlos con la Torres Amat. Para sumar otro libro: crear su archivo y registrarlo en
`src/lib/estudiar/personajes.ts`; la pestaña sale sola.

---

## Génesis: mapa de «dónde ocurrió» — 2026-12-28

La pestaña «Mapa» de Génesis muestra ahora un mapa geográfico en cuatro partes (orígenes, Abraham,
Isaac y Jacob, José), con vista de cerca de Canaán. El fondo es de Natural Earth (dominio público),
dibujado dentro de la app, sin servicios externos. Los lugares están en
`data/estudiar/mapas/genesis.json`: son **borrador de IA**, falta cotejarlos con un atlas bíblico
católico. Para sumar otro libro: crear su archivo y registrarlo en `src/lib/estudiar/mapas.ts`.

---

## Hechos de los Apóstoles — 2026-12-24

Publicado en `main` y sembrado en la base.

Los 28 capítulos (1.004 versículos) copiados de las fotos de la Torres Amat, ficha, mapa con «El
libro en breve» y 5 conexiones, camino con un versículo para aprender en cada paso, quiz del libro y
140 preguntas por capítulo (borrador de IA). Las reglas de ortografía nuevas también pusieron una
tilde que faltaba en tres versículos de Marcos, Mateo o Lucas («recibían», «mancomún»).

---

## Mateo y Lucas completos — 2026-12-24

Publicado en `main` y sembrado en la base. Lectura
de los 52 capítulos (2.221 versículos copiados de las fotos de la Torres Amat), ficha, mapa con «El
libro en breve» y conexiones, camino, quiz del libro y un quiz por capítulo (260 preguntas, borrador
de IA). La prueba que compara con los versículos de «Hablando con Dios» coincidió (Lc 15,20-24 es
una cita que termina antes del último versículo). Además, cada paso del Camino de los cuatro
Evangelios muestra un versículo para aprender (pedido del dueño). Detalle en `data/fuentes/README.md`.

---

## Sesión 1 — 2026-07-26

**Punto de partida:** proyecto ya tenía un commit inicial funcional (servidor Express, frontend,
32 temas de versículos con 1 cita fija cada uno, función "Palabra del día" con scraping de YouTube).

### Qué se hizo

1. **Revisión inicial del proyecto.** Se levantó el servidor local, se probó `/api/responder` (match
   por palabra clave y por IA) y se generó la Palabra del día por primera vez para confirmar que todo
   funcionaba de punta a punta antes de seguir. Se detectó que la etiqueta del frontend decía fijo
   "Padre Rubén Darío" aunque el canal rota entre varios sacerdotes (bug menor, quedó sin resolver
   porque después se eliminó toda la función).

2. **Ampliación de la base de versículos** (commit `09353cd`). El usuario notó que la app siempre
   contestaba lo mismo ante mensajes parecidos. Se identificó la causa: 1 solo versículo fijo por
   tema, sin variación. Cambios:
   - Se pasó de 32 a 47 temas (agregando estudios/exámenes, perdonar a otros, autoestima, depresión,
     adicciones, ruptura de pareja, nuevos comienzos, vida de oración, injusticia, servicio a los
     demás, enfermedad de un ser querido, embarazo/paternidad, vejez, miedo a la muerte, confesión).
   - Cada tema pasó a tener 2-3 opciones de versículo (98 en total), elegidas al azar en
     `responder.js`.

3. **Pregunta de seguridad del usuario y respuesta.** El usuario preguntó cómo blindar el proyecto
   para que nadie "robara" la IA o cambiara el contenido bíblico por otra cosa. Se explicó que el
   diseño ya protegía lo más importante (la IA solo elige un tema de una lista cerrada, nunca genera
   el texto que ve la persona), pero que faltaban controles de abuso de costo/API. El usuario decidió:
   - Eliminar por completo la función "Palabra del día" (era la única superficie con generación libre
     de texto por IA, y su endpoint de actualización no tenía ningún límite).
   - Límite de 5 mensajes por día por IP.
   - Tope de 500 caracteres por mensaje.

4. **Implementación de lo anterior** (commit `316362b`). Se borraron `server/palabraDelDia.js`,
   `scripts/actualizarPalabraDelDia.js`, las rutas y el cron en `server/index.js`, las dependencias
   `node-cron` y `youtube-transcript`, las referencias en frontend/README/`.env.example`. Se agregó
   un middleware de límite por IP (Map en memoria) y la validación de longitud en `responder.js`.
   Se probaron los tres controles con `curl` antes de dar por cerrado el cambio.

   **Bug encontrado y resuelto:** al reiniciar el servidor para probar los cambios, `TaskStop` sobre
   el proceso en background no mataba el proceso `node` hijo real, causando `EADDRINUSE` en los
   reinicios siguientes. Se resolvió encontrando el PID real con
   `Get-NetTCPConnection -LocalPort 3000` y matándolo con `Stop-Process -Force` antes de reintentar.

5. **Rediseño visual "Cielo sereno"** (commit `d0fdbda`). El usuario pidió un estilo específico
   (fondo azul cielo, tarjetas blancas, tipografía Inter, acentos azules) con CSS exacto provisto por
   él mismo. Se aplicó tal cual, sin tocar la estructura HTML (los `id` que usa `app.js` quedaron
   intactos). Ajuste posterior: el usuario pidió subir un tono el azul del fondo del degradado
   (`#EAF4FC` → `#D6EAFB` en el primer stop) — confirmado como correcto.

6. **Despliegue a producción.**
   - Se conectó el repo local a GitHub: https://github.com/octaviojaramilloa/Que_llevas_hoy_en_tu_Corazon
     (el usuario ya tenía el repo vacío creado).
   - Se agregó `render.yaml` (commit `d103a45`) para permitir un despliegue por Blueprint casi sin
     configuración manual.
   - El usuario creó la cuenta/Blueprint en Render. **Problema encontrado:** el GitHub App de Render
     solo tenía acceso a un repo (`n8n`), no aparecía el nuevo. Se resolvió usando la opción "Public
     Git Repository" de Render (el repo es público, así que no hacía falta dar permisos especiales).
   - Deploy exitoso: **https://un-momento-con-la-palabra.onrender.com** (plan gratis). Se verificó en
     el navegador real del usuario que el frontend cargaba con el diseño nuevo y que `/api/responder`
     funcionaba correctamente en producción (probado con un mensaje de tristeza → Salmo 30:5).
   - Nota registrada: el plan gratis de Render duerme el servicio tras ~15 min sin tráfico; la primera
     visita después tarda ~50 segundos en responder.

7. **Discusión de integración con WhatsApp** (sin implementar aún). Se acordó la idea: reactiva,
   mismo flujo que la web, sin mensajes proactivos (evita el tema de plantillas aprobadas por Meta).
   Falta decidir proveedor (Twilio vs Meta Cloud API). Se dejó registrada la advertencia de que el
   límite de "5/día por IP" no sirve tal cual para WhatsApp — habría que migrarlo a límite por número
   de teléfono.

8. **Sistema de documentación del proyecto.** Se creó `PENDIENTES.md` (detalle largo de pendientes),
   y luego, replicando la metodología de otro proyecto del usuario, se crearon `CLAUDE.md` (memoria
   permanente: producto, arquitectura, seguridad, design system, reglas de comportamiento del agente,
   y checklist de estado actual) y este mismo `HISTORIAL.md`. Se decidió NO crear `MODELO_DATOS.md`
   ni `REFERENCIA_NEGOCIO.md` por ahora — el proyecto no tiene base de datos ni reglas de negocio
   complejas que los justifiquen; se crearán si esas necesidades aparecen más adelante.

### Commits de esta sesión
- `09353cd` — Ampliar base de versiculos y rotar citas por tema
- `316362b` — Quitar Palabra del dia y agregar limites de uso y seguridad
- `d0fdbda` — Rediseno visual estilo Cielo sereno
- `d103a45` — Agregar render.yaml para despliegue por Blueprint en Render

### Pendiente para la próxima sesión
Ver `PENDIENTES.md` — lo principal es decidir el proveedor de WhatsApp y empezar la integración.

---

## Sesión 2 — 2026-08-15

**Contexto:** el 10 de agosto de 2026 hubo un terremoto en Colombia. El usuario quiere que la app
esté lista para acompañar a personas afectadas que buscan consuelo o quieren "hablar con Dios".

### Qué se hizo

1. **Diagnóstico antes de tocar código.** Se revisó la base de 47 temas: el contenido para miedo,
   duelo/pérdida, refugio y soledad ya estaba cubierto (no hacía falta escribir texto nuevo — regla
   del proyecto de no inventar contenido espiritual). Se identificaron 3 mejoras concretas: keywords
   específicas del terremoto, un botón para compartir el link, y evaluar el "sleep" del plan gratis
   de Render. El usuario eligió avanzar con las tres.

2. **Keywords del terremoto** (`data/versiculos.json`). Se agregaron a los temas ya existentes en
   vez de crear uno nuevo: "temblor"/"replica" a *Miedo*; "terremoto", "sismo", "desastre", "perdi
   mi casa", "se cayo mi casa", "damnificado", "sin hogar" a *Refugio*. Probado con
   `generarRespuesta()` directamente: "hubo un terremoto y perdi mi casa" → Refugio, "tengo miedo de
   que haya otra replica" → Miedo, "se murio mi papa en el terremoto" → Duelo y pérdida (esta última
   ya funcionaba antes por las keywords genéricas de duelo).

3. **Botón "Compartir por WhatsApp"** (`public/index.html`, `styles.css`, `app.js`). Botón en el
   header que abre `wa.me` con un mensaje pre-armado y el link de la página actual (usa
   `window.location`, así que funciona igual en local y en producción sin hardcodear el dominio).
   Objetivo: que se difunda fácil boca a boca entre comunidades afectadas.

4. **Contador de uso interno** (`server/estadisticas.js`, nuevo). El usuario pidió, a mitad de
   sesión, poder ver cuánta gente usa la app y por qué temas reza. Decisiones que tomó el usuario
   cuando se le preguntó:
   - Que el conteo sobreviva a los redeploys (Render free tier borra el disco local en cada uno) →
     se usa una base externa, **Upstash Redis** (free tier), en vez de memoria o archivo local.
   - Contar **total de mensajes respondidos**, no personas únicas por IP.
   - Además (pedido después, en el mismo hilo) se agregó conteo **por tema** (`HINCRBY` en un hash
     de Redis), para responder "por qué reza la gente", no solo cuánta.
   - Implementación: llamadas REST directas a Upstash (sin SDK nuevo, usa `fetch` nativo de Node 18+)
     desde `server/estadisticas.js`. `registrarUso()` se llama después de responder al usuario y
     nunca bloquea ni rompe la respuesta si Redis falla. Nuevo endpoint `GET /api/estadisticas`,
     protegido por `ADMIN_TOKEN` (variable de entorno inventada por el usuario) — sin token
     configurado, responde 404 como si no existiera; con Redis sin configurar, responde 503.
   - **Pendiente del usuario:** crear la cuenta gratis en Upstash y completar
     `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` y `ADMIN_TOKEN` en `.env` local y en las
     variables de entorno de Render (`render.yaml` ya las declara con `sync: false`, o sea Render
     va a pedir el valor a mano). Sin esto la app funciona igual, pero no cuenta nada.

5. **Sin resolver todavía:** la evaluación de upgrade de plan en Render para evitar el cold-start de
   ~50s (el usuario pidió evaluarlo pero no se llegó a presentar precios/opciones en esta sesión).

6. **El usuario aclaró que hoy no puede asumir ningún costo.** Se dejó registrado como decisión:
   seguir en el plan gratis de Render (evaluación de upgrade en pausa), y se confirmó que Upstash
   no entra en este freno porque su free tier no pide tarjeta. El usuario decidió posponer también
   la creación de la cuenta de Upstash (sin urgencia, no es un tema de costo sino de no querer
   sumar un paso más ahora).

7. **Commit y push.** Se commiteó todo con un mensaje descriptivo (`ea5f26a`, verificado antes que
   `.env` real siguiera ignorado por git — solo se subió `.env.example`) y se subió a
   `origin/main` a pedido explícito del usuario. Como el repo está conectado por Blueprint, Render
   debería redeployar solo.

8. **El usuario notó que, con Upstash pospuesto, el contador no estaba registrando nada** (el
   diseño original hacía que `registrarUso()` no hiciera nada sin Redis configurado). Se agregó un
   **respaldo en memoria** en `server/estadisticas.js`: cuenta ya mismo sin ninguna cuenta externa
   ni costo, se reinicia en cada redeploy, y pasa a usar Redis automáticamente en cuanto existan
   las credenciales de Upstash (sin tocar código de nuevo). `GET /api/estadisticas` ahora responde
   siempre que el `ADMIN_TOKEN` sea correcto (antes devolvía 503 si Redis no estaba configurado).
   Probado localmente: sin token → 404; con token → cuenta 3 mensajes de prueba correctamente,
   incluyendo el desglose por tema.

### Archivos nuevos o tocados
- `data/versiculos.json` — keywords de terremoto en *Miedo* y *Refugio*.
- `public/index.html`, `public/styles.css`, `public/app.js` — botón de compartir por WhatsApp.
- `server/estadisticas.js` — módulo de estadísticas con respaldo en memoria + Redis (Upstash)
  opcional.
- `server/index.js` — llama a `registrarUso()` y expone `GET /api/estadisticas`.
- `.env.example`, `render.yaml` — nuevas variables `UPSTASH_REDIS_REST_URL`,
  `UPSTASH_REDIS_REST_TOKEN`, `ADMIN_TOKEN`.

Todo probado localmente (arranque de servidor, `/api/responder`, `/api/estadisticas` con y sin
token, carga del HTML). Commiteado (`ea5f26a`) y subido a GitHub (`main`).

### Pendiente para la próxima sesión
1. El usuario tiene que definir `ADMIN_TOKEN` (local + Render) para poder ver el contador — ya
   funciona, solo falta esa contraseña.
2. Crear la cuenta en Upstash y cargar sus 2 variables queda pospuesto (sin apuro) para que el
   conteo sea persistente entre redeploys.
3. Retomar la evaluación de plan pago de Render (evitar el cold-start) — **pospuesto por falta de
   presupuesto**, no retomar salvo que el usuario lo pida.
4. Ver `PENDIENTES.md` para el resto (WhatsApp, dominio propio, etc. — sin cambios esta sesión).

---

## Sesión 3 — 2026-12-20

**Contexto:** sesión mayormente fuera del código (diagnóstico del PC del usuario), que terminó en
preparar las cuentas de usuario de la app.

### Qué se hizo

1. **Se confirmó que la app no usa Supabase** (ni código ni dependencias). El Supabase conectado a
   claude.ai es de otra cuenta del usuario (org "Alta Gerencia", proyecto "GPS", pausado).
2. **Discusión de cuentas de usuario.** Se explicaron opciones (Supabase, Firebase, Clerk, hecho a
   mano) y se recomendó Supabase con cuentas opcionales. Se señaló el tema de privacidad: lo que
   escribe la gente es muy personal.
3. **El usuario creó cuenta y proyecto de Supabase** con un Gmail dedicado al proyecto, guiado paso
   a paso (RLS automático encendido, auto-grant de tablas apagado). Sin tablas ni código todavía.
4. Se explicaron opciones para separar el repo de GitHub (organización vs cuenta nueva) — sin decidir.
5. **Nuevo proyecto: "Estudiar la Biblia".** El usuario compartió un documento de requisitos
   (`Downloads\PROMPT-Claude-Code-Biblia.md`) y un prototipo (`Downloads\prototipo.html`, 12 libros:
   Pentateuco y sapienciales). Decidió que sea **una pestaña más de esta misma app**, con estilo
   **Cielo sereno**, y aceptó mudar todo a **Next.js + Vercel** (opción A). El plan de "Tu camino"
   sincronizado quedó absorbido por la Fase 3 (cuentas) del documento.
6. Se aclaró que `versiculos.json` no viene de ninguna edición concreta. El usuario recordaba haber
   pasado un texto completo de la Biblia; no se encontró ni en el proyecto, ni en su historial de
   git, ni en sus carpetas. Queda abierto.
7. **Paso 0, pasos 1 a 4** (rama `migracion-nextjs`, sin tocar `main` ni Render):
   - Next.js 16 + TypeScript estricto + Tailwind 4 + ESLint + Prettier + Vitest, con cabeceras de
     seguridad.
   - Lógica de respuesta pasada a TypeScript, idéntica en comportamiento, con 21 pruebas.
   - Pantalla "Hablando con Dios" igual a la anterior, más la pestaña "Estudiar la Biblia" ("Pronto").
     Se corrigió el XSS de "Tu camino" y el "encontrá" del botón compartir.
   - Supabase: tablas `uso_mensajes` y `estadisticas_temas` con RLS y políticas explícitas, IP
     cifrada y funciones atómicas. Se cerraron las 2 advertencias de seguridad de `rls_auto_enable`.
   - `npm run chequeo` con los 9 puntos del documento. Hubo dos problemas en el propio script: en
     Windows, Lighthouse dejaba el chequeo colgado (Chrome deja abierta la salida) y la carpeta
     `informes/` no existía cuando se usaba. Ambos quedaron corregidos.
   - **Hallazgos:** 8 versículos con "Jehová" (Reina-Valera) y colores de Cielo sereno con poco
     contraste. No se corrigieron: los decide el usuario.
   - Informe: `informes/2026-12-20-paso-0-pasos-1-a-4.md`.
8. El usuario aprobó corregir los colores. Se oscurecieron un poco 7 colores de texto de Cielo
   sereno (calculado tono por tono contra cada fondo). Lighthouse: accesibilidad 96 → 100.
9. Se comprobó contra Bible Gateway que los versículos vienen de la Reina-Valera 1960: Habacuc 3:19
   es idéntico. El usuario fijó la regla **"solo textos católicos"** (CLAUDE.md §1), y el chequeo
   ahora falla si encuentra textos protestantes.
10. El usuario eligió la Biblia de Jerusalén y pidió descargarla en PDF. No se hizo, porque tiene
    derechos de autor. Se explicó que hace falta el permiso de la editorial y se propuso la Torres
    Amat como paso intermedio. Queda para la próxima sesión.

Detalle y decisiones pendientes en `PENDIENTES.md`.

---

## Sesión — 2026-12-21

1. **Los versículos ya son de una Biblia católica.** El usuario pidió usar la Torres Amat mientras
   llega el permiso de la Biblia de Jerusalén. No existe una copia digital confiable de la Torres
   Amat, así que se usó un texto escaneado con errores solo para encontrar cada pasaje, y luego se
   copió cada uno de las fotos del libro impreso de 1882 (Internet Archive). Una comparación
   automática confirmó que los 100 textos tienen exactamente las mismas palabras que el libro.
2. El usuario eligió: ortografía actualizada (`á` → `a`, `corazon` → `corazón`, `Christo` →
   `Cristo`) sin cambiar palabras; y reemplazar 3 pasajes que en esta traducción dicen otra cosa:
   Salmo 27:10 (Soledad), Isaías 54:13 (Hijos) y Colosenses 3:15 (Paz interior).
3. Cada versículo dice ahora de qué Biblia sale, y la app lo muestra bajo la cita (por ejemplo
   "Salmo 34:18 · Torres Amat (1882), ortografía actualizada (en esa edición: Salmo 33:19)"). El
   chequeo de calidad falla si algún versículo no dice su edición. Fuente y método en
   `data/fuentes/`.
4. `npm run chequeo`: 0 fallas. Queda 1 aviso: Lighthouse en el computador da rendimiento entre 77
   y 98 según la vez (varió también en la pestaña "Estudiar", que no se tocó); se medirá en Vercel.
5. Se redactó el correo para pedir permiso a Desclée de Brouwer por la Biblia de Jerusalén.
6. **Supabase conectado.** Se agregaron a `.env` la dirección y una clave al azar para cifrar las IP
   (generada sin mostrarla), y el usuario pegó la clave secreta. Costó un poco: el Bloc de notas
   tenía la clave pegada pero sin guardar (el título mostraba "*.env"). `npm run chequeo`: 0 fallas,
   0 avisos (Lighthouse 93 en el inicio). Con un mensaje de prueba se comprobó que Supabase guarda el
   límite de uso (IP cifrada, no la real) y el contador por tema.
7. **Vercel quedó esperando al usuario:** el conector de Vercel no tiene permiso para crear proyectos
   (403) y la sesión de la herramienta de Vercel en el computador venció. Hace falta
   `! vercel login`.
8. **"Estudiar la Biblia", Fase 1.** El usuario pidió hacerla sin revisión previa ("hazlo solo, más
   adelante lo valido"). Se hizo:
   - Migración con el catálogo de los 73 libros y las tablas de contenido, RLS de solo lectura
     pública (probado: la clave pública lee pero no puede escribir). Asesores de Supabase: 0 avisos.
   - Contenido de los 12 libros del prototipo pasado a JSON y sembrado con `npm run sembrar`. Se
     quitaron las citas textuales de versículos porque no se sabe de qué edición salen.
   - Pantallas de inicio y de libro (Ficha, Mapa, Camino, Quiz), y modo oscuro en toda la app.
   - Problema: la compilación se quedaba colgada. Causa: un cliente de Supabase compartido entre
     funciones con `"use cache"`. Se crea uno nuevo por lectura.
   - Capturas a 360 px en claro y oscuro, y el quiz probado tocando respuestas.
   - `npm run chequeo`: 0 fallas, 1 aviso (velocidad 80–87). Informe:
     `informes/2026-12-21-fase-1-estudiar.md`.
9. **Paso 5: publicada en Vercel.** El usuario aprobó el acceso de la herramienta de Vercel. Se creó
   el proyecto, se conectó a GitHub y se cargaron las 7 variables desde `.env` sin mostrarlas. El
   conector de Vercel no tenía permisos (403), así que todo se hizo con la herramienta `vercel`.
   Vercel agregó `.env*` al `.gitignore` (eso habría escondido `.env.example`): se deshizo.
   Resultado: https://un-momento-con-la-palabra.vercel.app, pública, Lighthouse 94–96.
10. **El usuario no veía "los medios círculos" del mapa** (eran de la Fase 2). Se adelantó esa parte:
    gráfico de arcos en la pestaña Mapa, con medios círculos anidados para que no se crucen. Se
    tocan con el dedo o se eligen con el teclado. Debajo aparece la explicación, el recuadro "Lee los
    dos pasajes" y la lista en orden bíblico. 13 pruebas nuevas (50 en total), chequeo sin fallas.
    El usuario también dijo que la página no le cargaba / estaba lenta: desde aquí Vercel responde
    en menos de 0,6 s; su propio Claude Code mostraba cortes de conexión (ECONNRESET), así que
    probablemente era su internet.
11. **Texto bíblico en "Lee los dos pasajes".** El usuario pidió poner el texto de la Biblia que
    usamos en cada conexión. Se copiaron 143 versículos (59 citas) de las fotos de la Torres Amat
    de 1882, página por página; el texto digitalizado tenía errores que las fotos corrigieron
    (palabras cambiadas, versículos pegados o vacíos). Luego se pasó a ortografía de hoy y se
    comprobó con un programa que no cambió ninguna palabra. Las citas con otra numeración en esa
    edición muestran las dos (por ejemplo Sir 24,1-12 es Sir 24,1-16). Hasta 6 versículos se ven
    abiertos; los más largos, en un desplegable; los capítulos enteros invitan a leerlos en la
    Biblia. Fuente: `data/fuentes/torres-amat-1882-estudiar.tsv`. 69 pruebas nuevas (119 en total).
12. **Explicación de cada grupo de libros** (Pentateuco, históricos, sabiduría, proféticos,
    Evangelios, Hechos, Cartas, Apocalipsis) en el inicio de "Estudiar la Biblia", a pedido del
    usuario. Las escribió la IA, por eso llevan la etiqueta "Borrador IA · Por revisar".
13. **Fase 2 terminada.** El usuario dijo "dale" a lo que faltaba:
    - Vista "Por tema" (`/estudiar/temas`): los 4 temas, y en cada uno sus conexiones de varios
      libros, en orden bíblico, con el texto Torres Amat de cada pasaje. Los botones "Por libro /
      Por tema" ahora son enlaces de verdad.
    - En el mapa de Eclesiástico: línea de épocas de Israel (se toca cada época; el punto marca el
      helenismo) y tarjeta del autor, Jesús ben Sirá. Contenido de IA, marcado "Borrador IA".
    - El recuadro "Lee los dos pasajes" pasó a su propio componente para usarlo en las dos vistas.
    - Chequeo: 0 fallas, 0 avisos, 121 pruebas.
14. **Velocidad del celular.** Lighthouse en Vercel daba 80 en el mapa y 86 en un tema: el
    navegador descargaba zod y todos los textos bíblicos. Se dejaron solo en el servidor. Ahora
    92–95 y 100 en accesibilidad, buenas prácticas y SEO. Informe:
    `informes/2026-12-21-fase-2-estudiar.md`.
15. **Pareja repetida en "Por tema".** Una sesión en la nube hizo la misma vista a la vez; se
    conservó la del computador. De la otra solo se tomó esta corrección: en "La Sabiduría" la pareja
    Pr 8,22-31 / Sir 24,1-12 salía dos veces (una al revés) y ahora sale una.
16. **Fase 3: cuentas.** El usuario dijo "arranquemos con la fase 3":
    - Entrar sin contraseña, con un enlace al correo. Perfil con casilla de autorización aparte y
      sin marcar; parroquia y comunidad explicadas como datos sensibles y voluntarios.
    - "Mis datos" para ver, corregir y borrar todo (borrar la cuenta borra perfil y progreso).
    - "Marcar como hecho" en cada paso del Camino, puntaje del quiz guardado (mejor y último) y
      pantalla "Mi progreso". Sin cuenta todo se sigue leyendo igual.
    - Base: tablas `perfiles`, `progreso_lecciones`, `progreso_quiz` con RLS (cada uno solo lo
      suyo; sin autorización no se guarda nada). El progreso se guarda por libro + número de paso,
      no por el id de la lección, porque `npm run sembrar` cambia los id.
    - Pruebas: 19 pasos en el navegador (dos vueltas seguidas), `npm run probar:privacidad` (14
      comprobaciones con dos cuentas de prueba, ahora dentro del chequeo) y 8 pruebas nuevas.
    - Arreglos encontrados al probar: el formulario se vaciaba si había un error; una sesión vieja
      de una cuenta borrada seguía sirviendo (ahora se le pregunta a Supabase cada vez).
    - Se añadió `.gitattributes` (fin de línea LF) porque Git en Windows cambiaba los archivos al
      juntar cambios y Prettier los marcaba.
    - Producción sigue en la Fase 2: faltan responsable, revisión legal, correo y panel de
      Supabase (`PENDIENTES.md` #3).

## Sesión — 2026-12-22

1. **Datos del responsable en la política.** Se pusieron el nombre del dueño y el correo del
   proyecto. La página sigue marcada como borrador hasta la revisión del abogado, que ahora se
   controla aparte (`REVISION_LEGAL`). Pruebas: 131 pasan, tipos y lint sin errores.
2. **Supabase:** el dueño configuró Site URL y Redirect URLs. Las plantillas de correo no se pueden
   editar sin conectar antes un servicio de correo.
3. **Correo:** con Gmail no se pudo; el dueño eligió Brevo. Cuenta creada y remitente verificado.
   Quedó en pausa antes de pasar la clave a Supabase (`PENDIENTES.md` #3).

## Sesión — 2026-12-23

1. **Brevo conectado.** El dueño creó la clave SMTP, la puso en Supabase y cambió las dos plantillas
   de correo. Prueba real: el correo llegó a la bandeja principal y el enlace dejó entrar en local.
2. **Hallazgo:** Brevo reemplaza el enlace por uno de rastreo. Queda por resolver antes de abrir las
   cuentas (`PENDIENTES.md` #3). Se agregó Brevo a la política de privacidad.
3. **Registro al derecho, idea del dueño.** Antes: correo, enlace y después el formulario. Ahora:
   formulario, correo de confirmación y la cuenta queda creada. Los datos esperan en una tabla
   privada (`registros_pendientes`) que se limpia sola a las 24 horas. Llenar el formulario con el
   correo de otra persona no cambia su cuenta. Se descartó usar un código en vez del enlace.
4. **Prueba real, sin terminar:** el dueño llenó el formulario y le llegó el correo, pero no se
   completó la confirmación (se vio en la base: el registro seguía en espera). Falta repetirla.
5. **Política nueva y formulario más corto.** El dueño entregó un texto nuevo de la política (10
   puntos) y pidió quitar parroquia y comunidad: se quitaron del formulario y de la base. La casilla
   ahora también declara ser mayor de 18 años. Los correos que nunca se confirman se borran solos.
6. **Tres aclaraciones en la política**, aprobadas por el dueño: algunos mensajes van a la IA de
   Anthropic, la IP se guarda cifrada para el límite diario y el administrador puede ver los datos.
7. **La app nueva reemplazó a la vieja.** El dueño la miró en su celular y aprobó. Se agregó un
   interruptor que esconde las cuentas en la app pública hasta la revisión del abogado, se quitó
   `render.yaml` y `main` pasó a ser la app en Next.js. Nadie usaba el link viejo: no se redirige.
8. **App vieja apagada** (Render suspendido por el dueño; comprobado).
9. **Prueba real del registro, completa:** formulario, correo y cuenta creada, comprobado en la base.
   Costó varios intentos porque el enlace llevaba a la app pública (cuentas escondidas) y Gmail
   juntaba los correos viejos. Las plantillas ahora usan `{{ .RedirectTo }}`.
10. **Marcos completo para leer.** Se copiaron los 677 versículos de las fotos
    de la Torres Amat de 1882 y se compararon palabra por palabra con el texto digital; esa
    comparación encontró un error de copia (Mc 16,7), ya corregido. Pantalla nueva
    `/estudiar/leer/marcos/1`. Siguen Juan, Mateo y Lucas.
11. **Marcos con el mismo esquema de los demás libros** (pedido del dueño): ficha, mapa, camino y
    quiz, más la pestaña "Leer" y un quiz de 5 preguntas por capítulo (80 en total). Todo lo escribió
    una IA y sale como "Borrador IA". El dueño lo vio y pidió publicarlo.
    La ficha muestra el texto del versículo clave en los 13 libros con contenido.
12. **Juan completo, con el mismo esquema:** 879 versículos copiados de las fotos y comparados con el
    texto digital, ficha, mapa, camino, quiz y 21 quices de capítulo (105 preguntas, borrador de IA).
    De paso se corrigió "Dijole" por "Díjole" en 5 textos de "Hablando con Dios", y dos detalles de
    ortografía en Marcos ("He aquí", "galileo").
13. **Hechos de los Apóstoles completo, con el mismo esquema:** 1.004 versículos, ficha, mapa,
    camino, quiz y 28 quices de capítulo (borrador de IA). Publicado y cargado en Supabase.
14. **Romanos completo, con el mismo esquema:** 433 versículos, ficha, mapa, camino, quiz y 16
    quices de capítulo (80 preguntas, borrador de IA). El dueño pidió publicarlo sin verlo antes.
15. **1 Corintios completo, con el mismo esquema:** 437 versículos, ficha, mapa, camino, quiz y 16
    quices de capítulo (80 preguntas, borrador de IA). De paso, "sugetos" pasó a "sujetos" y
    "Pentecostes" a "Pentecostés" en Hechos.
16. **2 Corintios completo, con el mismo esquema:** 255 versículos (tomo IV, imágenes 229 a 244), ficha,
    mapa, camino, quiz y 13 quices de capítulo (65 preguntas, borrador de IA). "Troade" pasó a
    "Tróade" en Hechos.
17. **Gálatas completo, con el mismo esquema:** 149 versículos (tomo IV, imágenes 245 a 253), ficha,
    mapa, camino, quiz y 6 quices de capítulo (30 preguntas, borrador de IA).
