# Informe de calidad — "Estudiar la Biblia", Fase 2 (2026-12-21)

**Qué se hizo:** gráfico de arcos en el Mapa; recuadro "Lee los dos pasajes" con el texto de la
Torres Amat (1882) en 59 citas (143 versículos copiados de las fotos del libro impreso); lista de
conexiones en orden bíblico; explicación de cada grupo de libros en el inicio; vista "Por tema"
(`/estudiar/temas`); línea de épocas de Israel y tarjeta del autor en Eclesiástico.

## Chequeo (`npm run chequeo`)

0 fallas, 0 avisos: tipos, ESLint, formato, 121 pruebas, compilación, dependencias, secretos,
RLS de Supabase (11 tablas), tildes, edición de cada texto y ninguna huella de versiones
protestantes.

## Lighthouse en Vercel (celular)

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | --- | --- | --- | --- |
| /estudiar | 93 | 100 | 100 | 100 |
| /estudiar/temas | 95 | 100 | 100 | 100 |
| /estudiar/temas/la-sabiduria | 93 | 100 | 100 | 100 |
| /estudiar/eclesiastico/mapa | 92 | 100 | 100 | 100 |

Primera medición: mapa 80 y tema 86. Causa: el código del celular descargaba la herramienta zod
(que además intenta usar `eval`, y la política de seguridad lo bloquea) y el archivo de textos.
Se dejaron en el servidor; la pantalla recibe solo los textos que muestra.

## Texto bíblico

- Edición: Torres Amat (1882), católica, de dominio público. Fuente y método en `data/fuentes/`.
- Ortografía actualizada sin cambiar ninguna palabra (comprobado con un programa).
- Pruebas: cada cita corta tiene texto con versículos seguidos; ninguna dice "Jehová"; los
  capítulos enteros invitan a leerlos en la Biblia.

## Pendiente de revisión humana (marcado "Borrador IA · Por revisar")

- Las 8 explicaciones de los grupos de libros.
- Las épocas de Israel y la tarjeta de Ben Sirá (`data/estudiar/epocas.json`).
- Todo el contenido de los 12 libros que ya venía como borrador.
