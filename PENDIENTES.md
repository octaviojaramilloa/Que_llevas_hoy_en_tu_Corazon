# Pendientes del proyecto — Un momento con la Palabra

Detalle extendido de los pendientes que en `CLAUDE.md` (sección 6, "Estado actual del proyecto")
solo aparecen como checklist resumido. Ver también `HISTORIAL.md` para el registro sesión por sesión.

Última actualización: 2026-12-20

## Ya hecho

- Base de versículos ampliada: 47 temas, 98 versículos en total (2-3 por tema), elegidos al azar
  para no repetir siempre la misma cita ante mensajes parecidos. (`data/versiculos.json`)
- Se eliminó por completo la función "Palabra del día" (scraping de YouTube, cron, endpoints,
  dependencias `node-cron` y `youtube-transcript`) para reducir superficie de ataque y simplificar
  el proyecto.
- Seguridad y límites de uso agregados en `server/index.js` / `server/responder.js`:
  - Límite de **5 mensajes por día por IP** en `/api/responder`.
  - Mensajes limitados a 500 caracteres.
  - La IA nunca genera libremente el versículo/reflexión/oración — solo elige un tema de una lista
    cerrada; si responde otra cosa, se descarta.
- Rediseño visual completo estilo "Cielo sereno" (fondo azul cielo con degradado, tarjetas blancas
  redondeadas, tipografía Inter, acentos azules). `public/index.html` y `public/styles.css`.
- Repo conectado a GitHub: https://github.com/octaviojaramilloa/Que_llevas_hoy_en_tu_Corazon
- Desplegado en Render (plan gratis) vía Blueprint (`render.yaml`):
  **https://un-momento-con-la-palabra.onrender.com**
  - Probado en producción de punta a punta (frontend + IA + base de versículos funcionando).
  - Nota: el plan gratis "duerme" el servicio tras ~15 min sin tráfico; la primera visita después
    tarda ~50 segundos en responder. Si esto molesta, considerar upgrade de plan.

- Keywords para el terremoto de Colombia (10 de agosto 2026): "terremoto", "sismo", "desastre",
  "temblor", "replica", "damnificado", etc. sumadas a los temas *Miedo* y *Refugio* ya existentes.
  (`data/versiculos.json`)
- Botón "Compartir por WhatsApp" en el header, con link armado dinámicamente (`public/app.js`).
- Contador interno de uso (total de mensajes + desglose por tema) vía Upstash Redis, expuesto en
  `GET /api/estadisticas` protegido por `ADMIN_TOKEN`. (`server/estadisticas.js`) — **ver pendiente
  #0 abajo, falta que el usuario complete las credenciales para que funcione.**

## Pendiente / en progreso

### ★ Paso 0 — Mudanza a Next.js + Vercel (EN CURSO, rama `migracion-nextjs`)
- Hechos (2026-12-20): pasos 1 a 4. Ver `informes/2026-12-20-paso-0-pasos-1-a-4.md`.
- Falta, en orden:
  1. ✅ (2026-12-21) Variables de Supabase en `.env`. Chequeo con 0 fallas y 0 avisos (RLS
     incluido), y probado que la app guarda en Supabase el límite de uso y el contador.
  2. Paso 5: crear el proyecto en Vercel (cuenta existente "octaviojaramilloa's projects"),
     conectado al repo y a la rama `migracion-nextjs`, con las mismas variables. Medir Lighthouse ahí.
  3. Paso 6: informe final del Paso 0 y visto bueno del usuario probando en su celular.
  4. Paso 7 (solo con aprobación): unir a `main`, quitar `render.yaml` y dejar Render redirigiendo
     al link nuevo.
- Decisiones abiertas del usuario:
  - **Regla: solo textos católicos (CLAUDE.md §1).** ✅ Resuelto de forma provisional
    (2026-12-21): los 101 textos ya son de la **Torres Amat (1882)**, verificados contra el libro
    impreso, con ortografía actualizada. Se cambiaron 3 pasajes cuyo sentido en esa traducción no
    calzaba con su reflexión: Salmo 68:6 → Salmo 27:10 (Soledad), Salmo 127:3-4 → Isaías 54:13
    (Hijos), Isaías 26:3 → Colosenses 3:15 (Paz interior). El chequeo ya no falla.
    - El usuario **quiere la Biblia de Jerusalén** (2026-12-20). Tiene derechos de autor (Desclée
      de Brouwer), así que hace falta el permiso por escrito de la editorial y los textos copiados del
      libro real. No se descargan PDF piratas y no se escriben versículos de memoria.
    - Correo de permiso a Desclée de Brouwer: borrador listo (2026-12-21); lo envía el usuario.
      Cuando llegue el permiso: copiar los textos del libro (no de memoria), cambiar `edicion`, y
      revisar si las reflexiones calzan con la nueva traducción.
- ✅ **Paso 5 (Vercel), 2026-12-21:** proyecto `un-momento-con-la-palabra` en "octaviojaramilloa's
  projects", conectado a GitHub, con las 7 variables (producción y vista previa; las secretas como
  "sensitive"). Publicado en https://un-momento-con-la-palabra.vercel.app desde la rama
  `migracion-nextjs`. Abre sin iniciar sesión. Probado: responde con la Torres Amat, guarda en
  Supabase, estadísticas ocultas sin token. Lighthouse en Vercel: 94–96 rendimiento, 100 en lo demás.
  - **Ojo:** en Vercel la rama principal sigue siendo `main` (la versión Express). Si se sube algo
    a `main` antes del Paso 7, Vercel intentaría publicarla en esa dirección y fallaría. Cada
    subida a `migracion-nextjs` crea una versión de prueba aparte.
  - El conector de Vercel no tiene permisos en este proyecto (403/404); se maneja con la
    herramienta `vercel` del computador, que quedó con sesión iniciada.
  - Cada subida a GitHub crea solo una versión de prueba. Para actualizar la dirección principal
    (hasta el Paso 7) se pide un despliegue de producción de la rama `migracion-nextjs` con
    `vercel api /v13/deployments` (gitSource + `"target":"production"`).
  - 2026-12-21: las versiones automáticas fallaban ("No Output Directory named public") porque el
    proyecto no sabía que es Next.js. Arreglado: framework = nextjs en la configuración del proyecto.
- **"Estudiar la Biblia", Fase 1: hecha el 2026-12-21, falta que el usuario la valide** (la pidió
  hacer sin revisión previa). Informe con lo pendiente: `informes/2026-12-21-fase-1-estudiar.md`.
  Para revisar con el usuario o el sacerdote:
  - Se quitaron las citas textuales de versículos del prototipo (edición desconocida); solo quedan
    las direcciones. Vuelven en la Fase 5 con la edición elegida.
  - Toda conexión "Lo cumple" se marcó como "Lectura de la Tradición (no es dogma)".
  - Velocidad: en este computador daba 80–87; en Vercel da 94–96. Resuelto.
  - Plan de copias de seguridad de Supabase (el contenido se reconstruye con `npm run sembrar`).
  - No se hicieron todavía: etiqueta "Texto provisional" en Hablando con Dios y formato de citas
    "Is 41,10" (la app sigue usando "Isaías 41:10").
- **Fase 2, en curso:** ✅ gráfico de arcos (medios círculos anidados, se tocan para ver la
  explicación), ✅ recuadro "Lee los dos pasajes", ahora con el texto de la Torres Amat (1882) en
  las 59 citas cortas (los capítulos enteros invitan a leerlos en la Biblia; cuando llegue el
  permiso de la Biblia de Jerusalén, cambiar `data/estudiar/pasajes.json`),
  ✅ lista por orden bíblico, ✅ explicación de cada grupo de libros en el inicio, como
  "Borrador IA" (2026-12-21, pedidos del usuario; **falta que una persona revise esas 8
  explicaciones** y cambie `DESCRIPCION_GRUPOS_ESTADO` a "aprobado"). ✅ vista "Por tema" (4 temas, con
  el texto de cada pasaje), ✅ línea de épocas de Israel y tarjeta del autor en Eclesiástico
  (`data/estudiar/epocas.json`, borrador IA). **Fase 2 terminada; falta que el usuario la valide.**
- **San Marcos, libro de muestra del Nuevo Testamento** (2026-12-21): borrador en
  `data/estudiar/libros/marcos.json`. Falta, en orden: 1) que lo revisen el usuario y el sacerdote;
  2) copiar de las fotos de la Torres Amat (1882) los 8 textos de la lista `POR_COPIAR` de
  `tests/estudiar.test.ts`; 3) cargarlo a Supabase con `npm run sembrar`, solo con aprobación del
  usuario. Con ese molde aprobado siguen Mateo, Lucas y Juan. Después faltan 57 libros: 23 del Nuevo
  Testamento, 16 históricos y 18 proféticos.

### 0. Contador de uso: falta el token para poder verlo, Upstash pospuesto
- El contador **ya cuenta mensajes y temas**, sin necesidad de ninguna cuenta externa: usa un
  respaldo en memoria (`server/estadisticas.js`) mientras no haya credenciales de Upstash.
- **Para poder consultarlo** (`GET /api/estadisticas?token=...`) falta una sola cosa: definir
  `ADMIN_TOKEN` (una contraseña que inventa el usuario, sin costo) en `.env` local y en las
  variables de entorno de Render.
- **Importante:** el conteo en memoria se reinicia en cada redeploy (Render free tier no tiene
  disco persistente). Si más adelante hace falta que el número no se pierda nunca, hay que crear
  una cuenta gratis en Upstash (https://console.upstash.com/ → Redis → REST API) y completar
  `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` — el código ya está preparado para usarlas
  automáticamente en cuanto existan, sin tocar código de nuevo. **Pospuesto por decisión del
  usuario (2026-08-15)**, no hay apuro.

### 1. Upgrade de plan en Render — **en pausa, no hay presupuesto hoy**
- El plan gratis "duerme" el servicio tras ~15 min sin tráfico; la primera visita después tarda
  ~50 segundos en responder. Se había pedido evaluar un plan pago para evitar esto, pero el usuario
  aclaró (2026-08-15) que hoy no puede asumir ningún costo. **Decisión: seguir en el plan gratis
  de Render, aceptando el cold-start.** No retomar esta evaluación salvo que el usuario lo pida.
  (Nota aparte: Upstash, usado para el contador de uso en el punto #0, sí es gratis sin tarjeta —
  no entra en este freno de presupuesto.)

### 2. Integración con WhatsApp (en discusión, sin decidir aún)
- Idea acordada: reactiva, mismo flujo que la web — la persona escribe cómo se siente por WhatsApp
  y recibe el mismo versículo + reflexión + oración de `responder.js`. No requiere mensajes
  proactivos (evita el tema de plantillas pre-aprobadas por Meta).
- Falta decidir el proveedor:
  - **Twilio**: sandbox gratis para probar en minutos; para producción con número propio tiene
    costo mensual + por mensaje.
  - **WhatsApp Cloud API de Meta**: oficial, gratis por mensaje en la mayoría de casos, pero setup
    más largo (cuenta Meta for Developers, número dedicado, a veces verificación de negocio).
- **Importante**: el límite actual de "5 mensajes/día" está basado en **IP**. Para WhatsApp esto no
  sirve tal cual, porque todos los mensajes entrantes llegarán desde la IP del proveedor (Twilio o
  Meta), no del usuario final. Habrá que cambiar la lógica de límite a **por número de teléfono**
  cuando se construya esta integración.

### 3. Cuentas de usuario con Supabase (en preparación, sin código todavía)
- **Hecho (2026-12-20):** el usuario creó una cuenta de Supabase con el Gmail dedicado del
  proyecto (no la cuenta personal/de trabajo, que tiene la org "Alta Gerencia" y el proyecto "GPS"),
  organización "Estudiandolabiblia" (Free) y un proyecto nuevo. Configuración recomendada al crearlo:
  nombre `un-momento-con-la-palabra`, región West US (cerca de Render, que corre en Oregón por
  defecto), Data API encendida, **auto-grant de tablas apagado**, **RLS automático encendido**.
  La contraseña de la base la guarda el usuario (nunca en el chat ni en el repo).
- **Decidido (2026-12-20):**
  - Objetivo de las cuentas: **solo historial "Tu camino" sincronizado entre dispositivos**. El
    límite de mensajes sigue por IP y no hay favoritos (por ahora).
  - Conexión: el usuario va a **cambiar el conector de Supabase en claude.ai a la cuenta nueva**
    (se pierde acceso a GPS desde el conector; aceptado).
- **Siguiente paso:** con el conector cambiado, diseñar la tabla del historial (con RLS por
  usuario) y el login, mostrarle el plan al usuario antes de tocar código.
- Recomendación dada: cuentas **opcionales** (la app debe seguir usándose sin registrarse), login
  con enlace por correo o Google, y cuidado de privacidad (lo que escribe la gente es muy personal:
  aviso de privacidad, RLS por usuario, opción de borrar la cuenta).
- Relacionado: posible mover el repo de GitHub a una organización o cuenta separada para el
  proyecto (opciones explicadas al usuario, sin decidir; si se mueve hay que reconectar Render).

### 4. Otras ideas mencionadas, sin decidir
- Conseguir un dominio propio para la app (en vez de `onrender.com`).
- Reconsiderar algo tipo "Palabra del día" pero con revisión humana antes de publicar (se quitó la
  versión anterior por temas de seguridad/control de contenido, no porque la idea fuera mala).

## Cómo retomar en otra sesión

Decirle a Claude: "sigamos con pendientes.md" o pegar directamente la sección que se quiera avanzar
(por ejemplo "sigamos con la integración de WhatsApp, quiero usar Twilio").
