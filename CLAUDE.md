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
- El usuario objetivo no es necesariamente técnico (dueño del proyecto incluido) — explicar cambios
  técnicos en términos sencillos, sin asumir vocabulario de desarrollo.

## 2. Arquitectura

Stack: Node.js + Express, sin build ni framework de frontend (HTML/CSS/JS planos servidos como
estáticos). Sin base de datos para el contenido — todo el contenido espiritual vive en
`data/versiculos.json` (curado a mano) y el estado por sesión del usuario vive en `localStorage`
del navegador (sección "Tu camino"). La única pieza de estado que sale del servidor es un contador
interno de uso (opcional) guardado en Redis (Upstash) — ver sección 3.

```
palabra-de-hoy-app/
├── data/versiculos.json   # Única fuente de contenido espiritual (ver esquema abajo)
├── public/                # index.html, styles.css, app.js — frontend estático
├── server/
│   ├── index.js           # Express + límite de mensajes por IP + endpoint de estadísticas
│   ├── claude.js           # Wrapper delgado del SDK de Anthropic
│   ├── responder.js        # Lógica de clasificación y armado de respuesta
│   └── estadisticas.js     # Contador de uso (total + por tema) vía Upstash Redis, opcional
├── render.yaml             # Blueprint de despliegue en Render
└── PENDIENTES.md / HISTORIAL.md / CLAUDE.md
```

### Esquema de `data/versiculos.json`

```
{
  "aperturas": [string],   // frases de apertura, se elige una al azar
  "cierres": [string],     // frases de cierre, se elige una al azar
  "fallback": [ { tema, ref, texto, reflexion, oracion } ],  // respaldo genérico si no hay tema
  "versiculos": [
    {
      "tema": string,
      "keywords": [string],     // para el buscador por palabras clave
      "opciones": [ { ref, texto, reflexion, oracion } ]  // 2-3 por tema, se elige una al azar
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
- **Límite de 5 mensajes por día por IP** en `/api/responder` (`server/index.js`, Map en memoria,
  se resetea si se reinicia el servidor — aceptable para el tamaño actual del proyecto).
- Mensajes limitados a 500 caracteres (`MENSAJE_MAX_LARGO` en `responder.js`).
- **Ya no existe** la función "Palabra del día" (scraping de YouTube + reflexión IA libre) — se quitó
  por completo por ser la única superficie donde la IA generaba texto libre sin control, y porque el
  endpoint de actualización no tenía ningún límite de uso. No reintroducir sin repensar los mismos
  controles de seguridad.
- **Contador de uso** (`server/estadisticas.js`): cuenta mensajes respondidos y desglose por tema.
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
- Acento principal: azul `#3B7DC4` (botones, links, tags, citas de oración). Texto principal `#2E3A4A`,
  texto secundario `#7C8CA0`.
- Botones primarios: redondeados (`border-radius: 999px`), azul sólido, hover más oscuro.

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
- ✅ Desplegado en Render (plan gratis, vía `render.yaml`):
  https://un-momento-con-la-palabra.onrender.com
- ✅ Sistema de documentación de proyecto (este archivo + HISTORIAL.md + PENDIENTES.md).
- ✅ Keywords del terremoto de Colombia (10-ago-2026) sumadas a *Miedo* y *Refugio*; botón para
  compartir la app por WhatsApp.
- ✅ Contador de uso (total + por tema): funciona ya con respaldo en memoria (sin cuenta externa),
  detrás de `ADMIN_TOKEN` en `GET /api/estadisticas`. Falta cargar `ADMIN_TOKEN` para poder
  consultarlo. Pasar a persistente entre redeploys (Upstash) queda pospuesto — ver `PENDIENTES.md` #0.
- ⏸️ Upgrade de plan en Render (evitar cold-start ~50s): **en pausa**, el usuario no puede asumir
  costos por ahora. Seguimos en el plan gratis. Ver `PENDIENTES.md` #1.
- 🚧 Integración con WhatsApp: idea acordada (reactiva, mismo flujo que la web), proveedor sin decidir
  (Twilio vs Meta Cloud API). Detalle en `PENDIENTES.md`.
- ❌ Dominio propio (hoy usa el subdominio gratis de Render).
- 🚧 Cuentas de usuario: proyecto de Supabase creado (2026-12-20, cuenta con Gmail dedicado del
  proyecto, RLS automático encendido). Falta decidir para qué son las cuentas y cómo conectarlo;
  sin código todavía. Ver `PENDIENTES.md` #3.
- ❌ Reconsiderar un "Palabra del día" con revisión humana antes de publicar (se quitó la versión
  automática por seguridad; la idea en sí no se descartó).

Ver `PENDIENTES.md` para el detalle largo de cada pendiente, y `HISTORIAL.md` para el registro
sesión por sesión de qué se hizo y cuándo.
