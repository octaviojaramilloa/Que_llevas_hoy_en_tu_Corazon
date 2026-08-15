# Pendientes del proyecto — Un momento con la Palabra

Detalle extendido de los pendientes que en `CLAUDE.md` (sección 6, "Estado actual del proyecto")
solo aparecen como checklist resumido. Ver también `HISTORIAL.md` para el registro sesión por sesión.

Última actualización: 2026-08-15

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

### 3. Otras ideas mencionadas, sin decidir
- Conseguir un dominio propio para la app (en vez de `onrender.com`).
- Autenticación / cuentas de usuario si el proyecto crece.
- Reconsiderar algo tipo "Palabra del día" pero con revisión humana antes de publicar (se quitó la
  versión anterior por temas de seguridad/control de contenido, no porque la idea fuera mala).

## Cómo retomar en otra sesión

Decirle a Claude: "sigamos con pendientes.md" o pegar directamente la sección que se quiera avanzar
(por ejemplo "sigamos con la integración de WhatsApp, quiero usar Twilio").
