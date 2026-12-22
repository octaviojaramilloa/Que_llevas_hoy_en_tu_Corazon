# Informe de calidad — Fase 3: cuentas (2026-12-21)

## Qué se hizo
- Entrar sin contraseña con un enlace al correo (`/cuenta/entrar` → `/auth/confirmar`).
- Perfil (`/cuenta/perfil`): nombres, apellidos y correo obligatorios; celular, ciudad, parroquia y
  comunidad opcionales. Casilla de autorización aparte, sin marcar, obligatoria la primera vez; la
  base de datos también rechaza un perfil sin ella. Se guarda la fecha de la autorización y nadie
  puede cambiarla.
- Ver, corregir y borrar los datos; borrar la cuenta borra perfil y progreso.
- "Marcar como hecho" en el Camino, puntaje del quiz (mejor y último) y `/cuenta/progreso`.
- Política de tratamiento de datos (`/privacidad`), enlazada desde el registro y el pie de página.
  **Borrador de IA**: falta responsable, contacto y revisión legal.
- No se guardan contraseñas, tarjetas ni documentos de identidad.

## Seguridad
- RLS en las 3 tablas nuevas (14 en total, todas con política explícita). Asesor de seguridad de
  Supabase: 0 avisos.
- La clave secreta solo se usa en el servidor para borrar la cuenta. Todo lo demás usa la sesión
  de la persona, así que la base decide qué puede ver.
- Las acciones del servidor revisan cada dato con zod y vuelven a comprobar quién es la persona.

## Pruebas
| Prueba | Resultado |
|---|---|
| Recorrido completo en el navegador (celular, 19 pasos: entrar, errores del formulario, crear cuenta, marcar paso, quiz, Mi progreso, corregir datos, cerrar sesión, volver a entrar, borrar cuenta) | 19/19, dos vueltas seguidas |
| `npm run probar:privacidad` (dos cuentas de prueba intentan verse y cambiarse) | 14/14 |
| Pruebas automáticas | 131 pasan (8 nuevas de las cuentas) |
| `npm run chequeo -- --sin-lighthouse` | 0 fallas, 1 aviso (faltan los datos del responsable) |

Las cuentas de prueba usan correos `@ejemplo.com` y se borran al terminar; en la base no quedó
ninguna.

## Problemas encontrados y arreglados
- Si el formulario tenía un error, se vaciaba y había que volver a escribir todo.
- Una sesión vieja de una cuenta ya borrada seguía sirviendo: ahora se le pregunta a Supabase si la
  cuenta existe (solo cuesta algo a quien tiene sesión).
- Redacción "Autorizo a el responsable" → "Autorizo a quien administra…".

## Dónde está
- Versión de prueba de Vercel (protegida con la cuenta de Vercel del dueño). Producción sigue en la
  Fase 2 a propósito.

## Falta para publicar (decisiones del dueño)
Ver `PENDIENTES.md` #3: responsable y contacto, revisión legal, proveedor de correo y dos ajustes
en el panel de Supabase (direcciones permitidas y plantilla del correo).
