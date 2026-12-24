# Pendientes del proyecto — Un momento con la Palabra

Detalle extendido de los pendientes que en `CLAUDE.md` (sección 6, "Estado actual del proyecto")
solo aparecen como checklist resumido. Ver también `HISTORIAL.md` para el registro sesión por sesión.

Última actualización: 2026-12-23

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

### Versículo para aprender en cada paso del Camino (pedido del dueño, 2026-12-24)

Hecho en los 20 pasos de los cuatro Evangelios (`data/estudiar/versiculos-camino.json`). Falta
ponerlo en los libros del prototipo cuando su texto esté copiado.

### ★ Paso 0 — Mudanza a Next.js + Vercel (✅ TERMINADA el 2026-12-23)
- **Paso 7 hecho:** `main` ya es la app en Next.js y Vercel la publica sola con cada subida a `main`.
  El servicio viejo de Render quedó suspendido (comprobado). Lo que sigue en esta sección es el registro de la mudanza.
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
    - Correo de permiso a Desclée de Brouwer: texto nuevo el 2026-12-23, para `eb@edesclee.com`
      (dirección dada por el usuario). **Enviado por el usuario el 2026-12-23**; si no contestan,
      insistir hacia el 2027-01-13. Pide dos etapas: ahora unos 160 pasajes
      breves, y más adelante **la Biblia completa** (el usuario quiere que se pueda leer y estudiar
      entera en la app). Alternativa sin permiso: la Torres Amat completa, revisada libro por libro.
      **En marcha, Evangelios primero:** Marcos publicado (2026-12-23), con
      ficha, mapa, camino, quiz y un quiz por capítulo (borrador de IA, por revisar). Para cargar un
      libro nuevo en la base real: `npm run sembrar -- <libro>`, y después subir a `main`;
      **Juan** publicado con el mismo esquema (2026-12-23). **Mateo y Lucas** preparados (2026-12-24), subidos a `main` (lectura y quiz por capítulo).
      **Falta sembrar** la ficha, el mapa, el camino y el quiz del libro (`npm run sembrar -- mateo` y `-- lucas`). Método en `data/fuentes/README.md`.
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

### 3. Cuentas de usuario (Fase 3 hecha el 2026-12-21; falta lo de abajo para publicarla)
Construida y probada (19 pasos en el navegador + 14 de privacidad con dos cuentas de prueba), en la
versión de prueba de Vercel. **Antes de pasarla a producción hace falta, de parte del dueño:**
1. ✅ (2026-12-22) **Responsable del tratamiento:** el dueño, con el correo del proyecto
   (`src/lib/cuenta/politica.ts`).
2. **Revisión legal** de `/privacidad` y del texto de la casilla de autorización con alguien que
   sepa de la Ley 1581 (lo pide el documento de requisitos). Hoy es un borrador de IA.
   El dueño la hará después con un abogado; al terminar, poner `REVISION_LEGAL` en `true`.
   - Texto nuevo del dueño (2026-12-23), más tres aclaraciones: la IA, la IP cifrada y el acceso del
     administrador. Para confirmar con el abogado: que existan los acuerdos de datos con Supabase,
     Vercel, Brevo y Anthropic (el punto 6 lo afirma), y cuánto tiempo guardar la IP cifrada (hoy no
     se borra sola).
3. ✅ (2026-12-23) **Proveedor de correo: Brevo**, conectado a Supabase por SMTP (plan gratis, 300
   correos al día). Probado: el correo llegó a la bandeja principal y el enlace dejó entrar (en
   local). Brevo ya figura en `/privacidad`, punto 5. Queda por resolver antes de abrir las cuentas:
   - **Rastreo de clics:** Brevo cambia el enlace de entrada por uno suyo (`sendibt2.com`), así que
     la llave de entrada pasa por ellos. No se encontró cómo apagarlo en el plan gratis. El dueño
     **descartó usar un código** (2026-12-23): el enlace es más fácil para quien sabe poco de
     tecnología. Queda dicho en `/privacidad`; preguntarle al abogado y a Brevo.
   - **Dominio propio:** con un remitente @gmail.com no se puede firmar (DKIM) y algunos correos
     pueden caer en spam. Tiene costo; lo decide el dueño.
4. ✅ (2026-12-22, lo hizo el dueño) **Supabase → Authentication → URL Configuration:** Site URL
   `https://un-momento-con-la-palabra.vercel.app` y Redirect URLs
   `https://un-momento-con-la-palabra.vercel.app/**` y `http://localhost:3000/**`.
5. ✅ (2026-12-23) **Supabase → Authentication → Emails → Templates.** "Magic link" (entrar) y
   "Confirm sign up" (confirmar) usan esta línea, que lleva a la misma app donde se pidió el enlace
   (local o pública), siempre que la dirección esté en Redirect URLs:
   ```html
   <p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email">Entrar a mi cuenta</a></p>
   ```
   Asuntos: "Entra a tu cuenta · Un momento con la Palabra" y "Confirma tu correo · Un momento con la
   Palabra". Son distintos a propósito: con el mismo asunto, Gmail junta los correos y es fácil
   abrir un enlace viejo.
- Ideas para después: sincronizar "Tu camino" de "Hablando con Dios" con la cuenta (era el objetivo
  decidido el 2026-12-20; la Fase 3 se hizo primero para "Estudiar la Biblia").

### 4. Otras ideas mencionadas, sin decidir
- Conseguir un dominio propio para la app (en vez de `onrender.com`).
- Reconsiderar algo tipo "Palabra del día" pero con revisión humana antes de publicar (se quitó la
  versión anterior por temas de seguridad/control de contenido, no porque la idea fuera mala).

## Cómo retomar en otra sesión

Decirle a Claude: "sigamos con pendientes.md" o pegar directamente la sección que se quiera avanzar
(por ejemplo "sigamos con la integración de WhatsApp, quiero usar Twilio").
