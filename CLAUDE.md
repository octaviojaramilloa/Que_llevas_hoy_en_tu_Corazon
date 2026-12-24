# Un momento con la Palabra — CLAUDE.md

Memoria permanente del proyecto. Leer esto primero en cada sesión nueva; es la fuente única de verdad
sobre qué existe, cómo está armado, y qué falta.

## 1. Producto

App web de acompañamiento espiritual católico: la persona escribe cómo se siente o qué necesita, y
recibe un pasaje bíblico relevante, con una reflexión y una oración corta.

Principios que no se negocian:
- **No sustituye** la oración personal, los sacramentos ni la guía de un sacerdote (se dice explícito
  en la UI).
- **La IA nunca inventa versículos, reflexiones ni oraciones.** Todo el contenido que ve la persona
  sale de una base curada y fija (`data/versiculos.json`). La IA solo puede elegir un nombre de tema
  de una lista cerrada — si responde cualquier otra cosa, se descarta.
- **Regla del dueño (2026-12-20): no se usa ningún texto ni recurso de Biblias protestantes.** Esto
  vale para versículos, reflexiones, notas, comentarios, conexiones entre pasajes, planes de lectura,
  preguntas y cualquier otro material, tanto en "Hablando con Dios" como en "Estudiar la Biblia".
  - **Prohibidas:** Reina-Valera (todas sus revisiones: 1909, 1960, 1995, Contemporánea…), NVI,
    LBLA, NTV, Dios Habla Hoy en su edición sin deuterocanónicos, la Traducción del Nuevo Mundo de
    los Testigos de Jehová y los comentarios o estudios bíblicos protestantes.
  - **Permitidas:** solo ediciones católicas con aprobación eclesiástica. Por ejemplo: El Libro del
    Pueblo de Dios, Biblia de Jerusalén, Biblia Latinoamericana, Biblia de la Conferencia Episcopal
    Española, Nácar-Colunga y Biblia de América.
  - Cada texto bíblico debe indicar de qué edición católica sale. Si no se sabe la edición, no se
    usa.
  - Señales de alerta: "Jehová", el canon sin libros deuterocanónicos y la redacción típica de la
    Reina-Valera.
  - `npm run chequeo` marca como **falla** (no como aviso) cualquier versículo con "Jehová".
- El usuario objetivo no es necesariamente técnico (dueño del proyecto incluido) — explicar cambios
  técnicos en términos sencillos, sin asumir vocabulario de desarrollo.

## 2. Arquitectura

> **Mudanza terminada (2026-12-23):** la app en Next.js reemplazó a la versión Express. `main` es la
> rama oficial: **todo lo que se suba a `main` se publica solo** en
> https://un-momento-con-la-palabra.vercel.app. Las demás ramas crean versiones de prueba. La versión
> Express quedó en el historial de git (commit `8ed8ed5`).

Stack: **Next.js 16 (App Router, Cache Components) + TypeScript estricto + Tailwind 4**, pensada
para publicarse en **Vercel** (cuenta del usuario "octaviojaramilloa's projects"). Base de datos y
cuentas futuras en **Supabase** (proyecto `mvzhhkdnenhrkbytrzvj`, organización "Estudiandolabiblia",
región us-east-1). El contenido de "Hablando con Dios" sigue en `data/versiculos.json`; "Tu camino"
sigue en `localStorage` (misma clave `diario_palabra`). Next.js 16 trae cambios: antes de escribir
código, leer `AGENTS.md` y la documentación incluida en `node_modules/next/dist/docs/`.

```
palabra-de-hoy-app/
├── data/versiculos.json        # Única fuente de contenido de "Hablando con Dios" (se valida con zod al cargar)
├── data/fuentes/               # De dónde sale cada texto bíblico (Torres Amat 1882, página por página)
├── data/estudiar/              # Contenido de "Estudiar la Biblia": libros.json (los 73) y libros/<slug>.json
│                               #   (12 del prototipo). Se carga a Supabase con `npm run sembrar`
├── src/app/                    # Pantallas: page.tsx (🙏 Hablando con Dios), estudiar/ (📖 inicio y
│   │                           #   estudiar/[libro]/ con 4 pestañas: ficha, mapa, camino, quiz),
│   │                           #   error.tsx, not-found.tsx, layout.tsx (pestañas + fuente Inter)
│   └── api/responder, api/estadisticas   # Rutas del servidor
├── src/components/             # Tarjeta, Boton, Pestanas y hablando/ (formulario, respuesta, Tu camino, compartir)
├── src/lib/responder/          # Palabras clave → IA (lista cerrada) → respaldo. Lógica pura, con pruebas
├── src/lib/claude.ts           # SDK de Anthropic (solo servidor)
├── src/lib/limite-uso.ts       # 5 mensajes/día por IP cifrada, en Supabase (respaldo en memoria en local)
├── src/lib/estadisticas.ts     # Contador por tema en Supabase
├── src/lib/supabase/servidor.ts# Cliente con clave secreta (solo servidor)
├── src/lib/supabase/publico.ts # Cliente con clave pública: lee el contenido de estudio (RLS)
├── src/lib/estudiar/           # modelos.ts (nombres, colores, estados, grupos), datos.ts ("use cache"), quiz.ts, arcos.ts,
│                               #   pasajes.ts (texto Torres Amat de data/estudiar/pasajes.json), epocas.ts
├── data/estudiar/quiz-capitulos/ # Un quiz por capítulo (archivo, no Supabase; borrador de IA; el puntaje no se guarda)
├── src/app/estudiar/leer/      # Lectura de libros completos, un capítulo por página (biblia.ts; hoy los Evangelios, Hechos, Romanos, 1 y 2 Corintios y Gálatas).
│                               #   Texto: scripts/biblia/armar.mjs, desde la copia en data/fuentes/
├── src/components/estudiar/    # Desplegable, Bloques, EtiquetaEstado, PestanasLibro, QuizLibro, GraficoArcos
├── src/app/cuenta/, auth/confirmar/, privacidad/  # Fase 3: cuentas (acciones.ts = acciones del servidor)
├── src/lib/cuenta/             # usuario.ts (sesión con getUser), progreso.ts, validacion.ts, politica.ts
├── src/lib/supabase/sesion.ts  # Cliente con la sesión de la persona (cookies); RLS decide qué ve
├── src/proxy.ts                # Renueva la sesión solo si hay cookie de Supabase (los anónimos no pagan nada)
├── src/app/cuenta/, auth/confirmar/, privacidad/  # Fase 3: cuentas (acciones.ts = acciones del servidor)
├── src/lib/cuenta/             # usuario.ts (sesión con getUser), progreso.ts, validacion.ts, politica.ts
├── src/lib/supabase/sesion.ts  # Cliente con la sesión de la persona (cookies); RLS decide qué ve
├── src/proxy.ts                # Renueva la sesión solo si hay cookie de Supabase (los anónimos no pagan nada)
├── src/types/database.ts       # Tipos generados desde Supabase (regenerar tras cada migración)
├── supabase/migrations/        # Cada cambio de la base, versionado. Aplicar con el conector de Supabase
├── tests/                      # Vitest
├── scripts/chequeo.mjs         # `npm run chequeo`: los 9 puntos de calidad del documento
├── scripts/estudiar/           # sembrar.mjs (`npm run sembrar`) y extraer-prototipo.mjs (usado una vez)
├── informes/                   # Informes de calidad (.md se guardan; los .json crudos se ignoran)
└── PENDIENTES.md / HISTORIAL.md / CLAUDE.md
```

Variables de entorno (ver `.env.example`): `ANTHROPIC_API_KEY`, `CLAUDE_MODEL`, `SUPABASE_URL`,
`SUPABASE_SECRET_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `IP_HASH_SECRET`, `ADMIN_TOKEN`. Sin las de
Supabase, "Hablando con Dios" funciona igual en local con respaldo en memoria; "Estudiar la Biblia"
sí necesita `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` (también para compilar).

**Next.js 16 con Cache Components — trampa conocida:** dentro de una función con `"use cache"` no
se puede reutilizar un cliente de Supabase creado afuera (trae una promesa de sesión pendiente) y la
compilación se queda colgada sin error. Por eso `obtenerClientePublico()` crea uno nuevo cada vez.
En Git Bash, las rutas que empiezan con `/` como argumento se convierten en carpetas de Windows:
usar `MSYS_NO_PATHCONV=1`.

### Esquema de `data/versiculos.json`

```
{
  "aperturas": [string],   // frases de apertura, se elige una al azar
  "cierres": [string],     // frases de cierre, se elige una al azar
  "fallback": [ { tema, ref, texto, edicion, refEdicion?, reflexion, oracion } ],  // respaldo genérico si no hay tema
  "versiculos": [
    {
      "tema": string,
      "keywords": [string],     // para el buscador por palabras clave
      "opciones": [ { ref, texto, edicion, refEdicion?, reflexion, oracion } ]  // 2-3 por tema, al azar
    }
  ]
}
```

### Lógica de `responder.js` (orden de prioridad, no cambiar sin razón fuerte)

1. **Palabras clave** (`buscarPorPalabrasClave`): recorre todos los temas, cuenta keywords que
   aparecen como palabra completa en el mensaje (normalizado, sin acentos). Gana el tema con más
   coincidencias.
2. **IA como respaldo** (`clasificarConIA`): solo si nada coincidió por palabra clave. Le pide a
   Claude que elija EXACTAMENTE un nombre de tema de la lista fija, o "NINGUNO". Si responde algo
   que no matchea ningún tema real, se descarta (nunca se inventa contenido).
3. **Fallback genérico**: si ni palabra clave ni IA encontraron tema.

Una vez elegido el tema, se elige **al azar** una de sus 2-3 `opciones` de versículo — así mensajes
parecidos no siempre devuelven la misma cita.

## 3. Seguridad y límites de uso

- `ANTHROPIC_API_KEY` vive solo en el servidor (`.env`, nunca en el repo, nunca en el navegador).
- **Límite de 5 mensajes por día por IP** en `/api/responder`. En `main` (Express) es un Map en
  memoria. En la rama Next.js vive en Supabase (`uso_mensajes` + función atómica
  `consumir_mensaje`), con la IP guardada **cifrada** (HMAC con `IP_HASH_SECRET`, nunca la IP real:
  es dato personal según la Ley 1581).
- **Supabase:** toda tabla con RLS **y política explícita**. Las tablas internas del servidor llevan
  la política restrictiva "nadie_desde_la_api" y solo se usan con la clave secreta. Cada cambio de
  esquema va como archivo en `supabase/migrations/` y se aplica con el conector (mismo nombre).
- **Textos bíblicos (2026-12-21):** ya no hay Reina-Valera. Los 101 textos son de la **Torres Amat
  (1882)**, católica y de dominio público, copiados de las fotos del libro impreso y con ortografía
  actualizada (ninguna palabra cambiada). Cada uno lleva `edicion` (y `refEdicion` si la numeración
  de la Vulgata es distinta); la app la muestra bajo la cita. Fuente y método: `data/fuentes/`.
  Es **provisional** hasta tener el permiso de la Biblia de Jerusalén. Al cambiar un texto: copiarlo
  de una edición católica real (nunca de memoria) y anotar su edición; `npm run chequeo` falla si
  falta.
- Mensajes limitados a 500 caracteres (`MENSAJE_MAX_LARGO` en `responder.js`).
- **Ya no existe** la función "Palabra del día" (scraping de YouTube + reflexión IA libre) — se quitó
  por completo por ser la única superficie donde la IA generaba texto libre sin control, y porque el
  endpoint de actualización no tenía ningún límite de uso. No reintroducir sin repensar los mismos
  controles de seguridad.
- **Contador de uso** (en `main`: `server/estadisticas.js` con Upstash opcional; en la rama Next.js:
  tabla `estadisticas_temas` de Supabase, persistente, ya no hace falta Upstash): cuenta mensajes
  respondidos y desglose por tema.
  No cuenta nada del texto que escribe la persona, solo el tema resultante y un total. Expuesto en
  `GET /api/estadisticas?token=...`, protegido por `ADMIN_TOKEN` — sin token válido responde 404
  (no revela que el endpoint existe). Dos niveles de persistencia, sin que haya que elegir uno:
  - Sin `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` configuradas: cuenta en memoria del
    proceso. Funciona ya mismo sin crear ninguna cuenta, pero se reinicia en cada redeploy.
  - Con esas dos variables configuradas: cuenta en Redis (Upstash, free tier), persistente entre
    redeploys. El código detecta solo cuál usar (`persistente: true/false` en la respuesta del
    endpoint).

## 4. Design system — "Cielo sereno"

- Fondo: degradado `#D6EAFB → #F0F8FD → #FFFFFF` (azul cielo arriba, blanco abajo), `background-attachment: fixed`.
- Tarjetas: blancas, `border-radius: 22px`, sin borde, sombra suave azulada (`rgba(100,140,190,0.12)`).
- Tipografía: **Inter** (Google Fonts, pesos 400/500/600/700), con fallback a system fonts.
- Acento principal: azul `#336DAB` (botones, links, tags, citas de oración). Texto principal `#2E3A4A`,
  texto secundario `#637080`. Todos los colores de `src/app/globals.css` se ajustaron el 2026-12-20
  para cumplir el contraste mínimo 4,5:1 (antes: azul `#3B7DC4`, gris `#7C8CA0`, verde `#2F8F5B`).
  Al agregar colores nuevos de texto, verificar el contraste: `npm run chequeo` lo mide con Lighthouse.
- Botones primarios: redondeados (`border-radius: 999px`), azul sólido, hover más oscuro.
- **Modo oscuro "Cielo de noche"** (2026-12-21): sigue la configuración del celular
  (`prefers-color-scheme`). Los colores se cambian en un solo lugar (`globals.css`): usar siempre
  las clases del tema (`bg-superficie`, `text-sobre-azul`, `text-texto`…), nunca `bg-white` ni
  `text-white`. Contraste verificado 4,5:1 o más en ambos modos.
- Colores de las conexiones: verde = dice lo mismo, naranja = lo completa, morado = lo cumple (solo
  para puntos y bordes, nunca para texto).

## 5. Reglas de comportamiento del agente (aprendidas en sesión)

- **Antes de elegir plataforma/proveedor externo** (hosting, WhatsApp, dominios, etc.), preguntar al
  usuario con opciones claras y sus trade-offs — no asumir. El dueño del proyecto decide, yo explico
  las implicancias en términos simples.
- **Nunca mostrar el valor de `ANTHROPIC_API_KEY` (ni ningún secreto) en el chat** — guiar al usuario
  a abrir su propio `.env` o el panel del proveedor.
- **Windows / puertos ocupados**: `TaskStop` sobre un proceso `npm run dev` en background a veces NO
  mata el proceso `node` hijo real (queda escuchando en el puerto). Si el server no arranca por
  `EADDRINUSE`, buscar el PID real con
  `powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 3000 | Select-Object -ExpandProperty OwningProcess -Unique"`
  y matarlo con `Stop-Process -Id <pid> -Force` antes de reintentar.
- Solo commitear cuando el usuario lo pide explícitamente (regla general del harness, reafirmada en
  este proyecto).
- El límite de "5 mensajes/día" está implementado **por IP**. Si se conecta WhatsApp, esa lógica no
  sirve tal cual (todos los mensajes entrantes llegan desde la IP del proveedor) — hay que migrarla a
  límite por número de teléfono. Ver `PENDIENTES.md`.

## 6. Estado actual del proyecto

- ✅ Base de versículos: 47 temas, 98 versículos, rotación aleatoria por tema.
- ✅ Seguridad: límite 5 msj/día por IP, tope 500 caracteres, IA nunca genera contenido libre.
- ✅ Función "Palabra del día" eliminada (YouTube/cron/reflexión libre de IA).
- ✅ Rediseño visual "Cielo sereno" (Inter + azul cielo).
- ✅ Repo en GitHub: https://github.com/octaviojaramilloa/Que_llevas_hoy_en_tu_Corazon
- ✅ Publicada en Vercel desde `main`: https://un-momento-con-la-palabra.vercel.app. La versión vieja
  de Render está suspendida (2026-12-23; nadie la usaba).
- ✅ Sistema de documentación de proyecto (este archivo + HISTORIAL.md + PENDIENTES.md).
- ✅ Keywords del terremoto de Colombia (10-ago-2026) sumadas a *Miedo* y *Refugio*; botón para
  compartir la app por WhatsApp.
- ✅ Contador de uso (total + por tema): funciona ya con respaldo en memoria (sin cuenta externa),
  detrás de `ADMIN_TOKEN` en `GET /api/estadisticas`. Falta cargar `ADMIN_TOKEN` para poder
  consultarlo. Pasar a persistente entre redeploys (Upstash) queda pospuesto — ver `PENDIENTES.md` #0.
- El dueño no puede asumir costos por ahora (Vercel, Supabase y Brevo en plan gratis).
- 🚧 Integración con WhatsApp: idea acordada (reactiva, mismo flujo que la web), proveedor sin decidir
  (Twilio vs Meta Cloud API). Detalle en `PENDIENTES.md`.
- ❌ Dominio propio (hoy usa el subdominio gratis de Render).
- ✅ **Paso 0 — mudanza a Next.js + Vercel**, terminada el 2026-12-23.
- 🚧 **"Estudiar la Biblia", Fase 1** (2026-12-21, hecha sin visto bueno previo por pedido del
  usuario; falta que la valide): 73 libros, 12 con ficha/mapa/camino/quiz desde Supabase, modo
  oscuro. Informe: `informes/2026-12-21-fase-1-estudiar.md`. Fase 2 hecha (falta validarla): arcos con texto Torres Amat en "Lee los dos pasajes", explicación
  de cada grupo, vista "Por tema" (`/estudiar/temas`), épocas y autor de Eclesiástico (`epocas.json`).
- 🚧 **Cuentas, Fase 3** (2026-12-21, falta validarla): registro con el formulario primero
  (`/cuenta/crear`; los datos esperan en `registros_pendientes` hasta confirmar el correo, máximo
  24 horas) y entrar con enlace al correo (sin contraseña; el dueño no quiere códigos), perfil (nombres, apellidos y correo obligatorios; celular y ciudad
  opcionales; **sin parroquia ni comunidad**, decisión del dueño, 2026-12-23) con casilla de
  autorización aparte y mayoría de edad (Ley 1581), ver/corregir/borrar datos y cuenta, "Marcar como hecho" en el Camino, puntaje
  del quiz (mejor y último) y "Mi progreso". **Escondidas en la app pública** con el interruptor
  `src/lib/cuenta/activas.ts` (se abren con `CUENTAS_PUBLICAS=si` en Vercel) hasta tener: revisión legal de `/privacidad` (`REVISION_LEGAL` en
  `src/lib/cuenta/politica.ts`), y resolver el rastreo de clics de Brevo en
  el enlace de entrada (Brevo y las plantillas de correo ya están conectados, 2026-12-23).
  "Tu camino" de "Hablando con Dios" sigue en el celular (sin sincronizar). Informe:
  `informes/2026-12-21-fase-3-cuentas.md`. Ver `PENDIENTES.md` #3.
- ❌ Reconsiderar un "Palabra del día" con revisión humana antes de publicar (se quitó la versión
  automática por seguridad; la idea en sí no se descartó).

Ver `PENDIENTES.md` para el detalle largo de cada pendiente, y `HISTORIAL.md` para el registro
sesión por sesión de qué se hizo y cuándo.
