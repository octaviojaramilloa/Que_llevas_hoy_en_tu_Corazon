# Un momento con la Palabra

App web católica con dos secciones:

- **🙏 Hablando con Dios:** la persona cuenta lo que siente y recibe un pasaje bíblico, una reflexión
  y una oración corta, siempre tomados de una base curada y fija (`data/versiculos.json`). La IA
  nunca inventa contenido: solo ayuda a elegir el tema de una lista cerrada.
- **📖 Estudiar la Biblia:** estudio por libro o por tema (en construcción).

**No sustituye la oración personal, los sacramentos ni la guía de un sacerdote.**

## Tecnología

Next.js 16 + TypeScript + Tailwind, base de datos en Supabase, publicación en Vercel. Detalle
completo en `CLAUDE.md`.

## Cómo correrla en tu computador

```bash
npm install
cp .env.example .env    # y completa los valores (nunca subas .env a GitHub)
npm run dev             # abre http://localhost:3000
```

Sin las variables de Supabase la app funciona igual, con el límite y el contador guardados solo en
memoria. Sin `ANTHROPIC_API_KEY`, usa únicamente las palabras clave.

## Comandos útiles

| Comando           | Qué hace                                                        |
| ----------------- | --------------------------------------------------------------- |
| `npm run dev`     | Abre la app en modo desarrollo                                  |
| `npm test`        | Corre las pruebas automáticas                                   |
| `npm run chequeo` | Chequeo de calidad completo (tipos, estilo, pruebas, seguridad…) |
| `npm run build`   | Compila la versión de producción                                |

## Seguridad

- Las claves (Claude, Supabase) solo viven en el servidor.
- Máximo 5 mensajes por día por persona (IP guardada cifrada) y 500 caracteres por mensaje.
- Todas las tablas de Supabase con seguridad por filas (RLS) y política explícita.
