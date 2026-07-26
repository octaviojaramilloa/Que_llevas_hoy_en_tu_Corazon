# Un momento con la Palabra

App web de acompañamiento espiritual católico: la persona cuenta lo que siente o necesita, y recibe un pasaje
bíblico relevante, con una reflexión y una oración corta. Incluye una sección "Palabra de hoy" con el Evangelio
diario tomado del canal de YouTube del Padre Rubén Darío García.

**No sustituye la oración personal, los sacramentos ni la guía de un sacerdote.** Las citas bíblicas siempre
vienen de una base curada y fija — la IA nunca las inventa, solo ayuda a elegir el tema más adecuado.

## Estructura del proyecto

```
palabra-de-hoy-app/
├── data/
│   ├── versiculos.json        # Base curada de versículos, temas, reflexiones y oraciones
│   └── palabra-del-dia.json   # Se genera automáticamente (no editar a mano)
├── public/                    # Frontend (HTML, CSS, JS plano, sin build)
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── server/
│   ├── index.js                # Servidor Express + rutas API + cron diario
│   ├── claude.js               # Wrapper de la API de Anthropic (Claude)
│   ├── responder.js            # Lógica: clasifica el tema y arma la respuesta
│   └── palabraDelDia.js        # Trae el Evangelio de hoy desde YouTube y lo resume
├── scripts/
│   └── actualizarPalabraDelDia.js  # Ejecuta la actualización manualmente
├── package.json
└── .env.example
```

## 1. Requisitos

- Node.js 18 o superior
- Una clave de API de Anthropic (https://console.anthropic.com/) — opcional pero muy recomendada; sin ella,
  la app sigue funcionando con un buscador por palabras clave en vez de IA, y la Palabra del día no se genera.

## 2. Instalación

```bash
cd palabra-de-hoy-app
npm install
cp .env.example .env
```

Edita `.env` y coloca tu `ANTHROPIC_API_KEY`. Los demás valores ya vienen con buenos valores por defecto
(incluyendo el `YOUTUBE_CHANNEL_ID` del Padre Rubén Darío García).

## 3. Ejecutar en desarrollo

```bash
npm run dev
```

Abre http://localhost:3000

## 4. Actualizar la Palabra del día manualmente

El servidor la actualiza solo todos los días a las 7:00 AM (hora del servidor) mientras esté corriendo, pero
también puedes forzarla en cualquier momento:

```bash
npm run actualizar-palabra
```

Esto navega al canal de YouTube, busca el video más reciente "EVANGELIO DE HOY", extrae su transcripción
automática, genera una reflexión breve con Claude, y guarda el resultado en `data/palabra-del-dia.json`.

Nota: la extracción de transcripciones de YouTube (paquete `youtube-transcript`) usa un endpoint público no
oficial. Si YouTube cambia su plataforma, puede dejar de funcionar temporalmente — en ese caso revisa si hay
una versión más nueva del paquete, o considera migrar a la API oficial de YouTube Data si el Padre Rubén Darío
autoriza conectar su canal directamente.

## 5. Cómo funciona la clasificación con IA

Cuando `ANTHROPIC_API_KEY` está configurada, `server/responder.js` le pide a Claude que elija el tema más
adecuado de una lista fija (nunca le pide que invente una cita bíblica). Si la IA no responde, falla, o no
está configurada, la app usa automáticamente un buscador por palabras clave como respaldo — nunca se queda
sin responder.

## 6. Desplegar en producción

Cualquier proveedor que corra Node.js sirve. Opciones sencillas:

- **Render / Railway / Fly.io**: conecta el repositorio, configura la variable de entorno
  `ANTHROPIC_API_KEY` (y opcionalmente `CLAUDE_MODEL`, `YOUTUBE_CHANNEL_ID`, `PORT`), y usa
  `npm install && npm start` como comando de arranque.
- **VPS propio**: instala Node 18+, clona el proyecto, configura `.env`, y usa un gestor de procesos como
  `pm2` (`pm2 start server/index.js --name palabra-de-hoy`) para que se reinicie solo.

Recuerda: `data/palabra-del-dia.json` se regenera solo (por el cron interno). Si tu proveedor reinicia el
proceso o el disco no es persistente, ese archivo se perderá y se recreará al día siguiente sin problema —
también puedes correr `npm run actualizar-palabra` justo después de desplegar.

## 7. Próximos pasos sugeridos

- Conectar WhatsApp (vía la API de WhatsApp Business o Twilio) reutilizando `server/responder.js`.
- Agregar autenticación simple si se vuelve una app con cuentas de usuario.
- Pedir al Padre Rubén Darío que confirme y, si quiere, mejore la reflexión generada automáticamente antes
  de publicarla — por respeto y precisión pastoral.
