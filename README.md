# Un momento con la Palabra

App web de acompañamiento espiritual católico: la persona cuenta lo que siente o necesita, y recibe un pasaje
bíblico relevante, con una reflexión y una oración corta.

**No sustituye la oración personal, los sacramentos ni la guía de un sacerdote.** Las citas bíblicas siempre
vienen de una base curada y fija — la IA nunca las inventa, solo ayuda a elegir el tema más adecuado.

## Estructura del proyecto

```
palabra-de-hoy-app/
├── data/
│   └── versiculos.json        # Base curada de versículos, temas, reflexiones y oraciones
├── public/                    # Frontend (HTML, CSS, JS plano, sin build)
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── server/
│   ├── index.js                # Servidor Express + rutas API + límite de mensajes por IP
│   ├── claude.js               # Wrapper de la API de Anthropic (Claude)
│   └── responder.js            # Lógica: clasifica el tema y arma la respuesta
├── package.json
└── .env.example
```

## 1. Requisitos

- Node.js 18 o superior
- Una clave de API de Anthropic (https://console.anthropic.com/) — opcional pero muy recomendada; sin ella,
  la app sigue funcionando con un buscador por palabras clave en vez de IA.

## 2. Instalación

```bash
cd palabra-de-hoy-app
npm install
cp .env.example .env
```

Edita `.env` y coloca tu `ANTHROPIC_API_KEY`. Los demás valores ya vienen con buenos valores por defecto.

## 3. Ejecutar en desarrollo

```bash
npm run dev
```

Abre http://localhost:3000

## 4. Cómo funciona la clasificación con IA

Cuando `ANTHROPIC_API_KEY` está configurada, `server/responder.js` le pide a Claude que elija el tema más
adecuado de una lista fija (nunca le pide que invente una cita bíblica). Si la IA no responde, falla, o no
está configurada, la app usa automáticamente un buscador por palabras clave como respaldo — nunca se queda
sin responder. Cada tema tiene 2-3 versículos posibles, elegidos al azar, para no repetir siempre la misma
cita ante mensajes parecidos.

## 5. Seguridad y límites de uso

- La clave de Anthropic vive solo en el servidor (`.env`); nunca se envía al navegador.
- Cada dirección IP puede pedir un máximo de **5 respuestas por día** (`server/index.js`), para evitar que
  alguien abuse del endpoint y agote el saldo de la API.
- Los mensajes están limitados a 500 caracteres.
- La IA nunca genera libremente el versículo, la reflexión ni la oración que ve la persona: solo elige un
  nombre de tema de una lista cerrada definida en `data/versiculos.json`. Si responde cualquier otra cosa,
  se descarta y se usa una respuesta genérica de respaldo.

## 6. Desplegar en producción

Cualquier proveedor que corra Node.js sirve. Opciones sencillas:

- **Render / Railway / Fly.io**: conecta el repositorio, configura la variable de entorno
  `ANTHROPIC_API_KEY` (y opcionalmente `CLAUDE_MODEL`, `PORT`), y usa `npm install && npm start` como
  comando de arranque.
- **VPS propio**: instala Node 18+, clona el proyecto, configura `.env`, y usa un gestor de procesos como
  `pm2` (`pm2 start server/index.js --name palabra-de-hoy`) para que se reinicie solo.

## 7. Próximos pasos sugeridos

- Conectar WhatsApp (vía la API de WhatsApp Business o Twilio) reutilizando `server/responder.js`.
- Agregar autenticación simple si se vuelve una app con cuentas de usuario.
