# Fuente de los textos bíblicos de "Hablando con Dios"

**Edición:** Torres Amat, *La Sagrada Biblia* (traducción católica de la Vulgata), edición de 1882
en cuatro tomos. Es de dominio público. El escaneo de esa edición está en Internet Archive:
https://archive.org/details/la-sagrada-biblia-vulgata-tomo-iiv_202111

**Cómo se armó (2026-12-21):** cada uno de los 100 pasajes se leyó en la foto de la página del
libro impreso (columna `pagina_escaneo`: tomo y número de imagen del escaneo). Para ubicarlos más
rápido se usó un texto digitalizado por OCR (módulo SWORD "TorresAmat"), pero el texto final se
copió del escaneo, no del OCR.

**`torres-amat-1882.tsv`:** el texto tal como está impreso en 1882 (`á`, `corazon`, `Christo`…).
En `data/versiculos.json` va la misma letra con la ortografía de hoy: solo se cambiaron tildes y
la forma de escribir nombres (`Christo` → `Cristo`, `Jesu-Christo` → `Jesucristo`); ninguna palabra.

**Numeración:** la Torres Amat sigue a la Vulgata. La app muestra la cita con la numeración de las
Biblias de hoy (`cita_app`) y, si cambia, también la de esta edición (`cita_torres_amat`). Ejemplos:
Salmo 34:18 es el Salmo 33:19; 1 Reyes es 3 Reyes; Nehemías es 2 Esdras.

Es un texto **provisional**, hasta tener el permiso para usar la Biblia de Jerusalén.

## "Estudiar la Biblia": texto de los pasajes de las conexiones

**`torres-amat-1882-estudiar.tsv`** (2026-12-21): los 143 versículos de las 59 citas que tienen
texto en el recuadro "Lee los dos pasajes" del mapa, uno por fila, con la cita en la numeración de
esta edición y la página del escaneo. Mismo método: el texto se copió de la foto de cada página; el
OCR solo sirvió para ubicarlo (tenía errores: palabras cambiadas, versículos pegados o vacíos).

En `data/estudiar/pasajes.json` va la misma letra con ortografía de hoy: tildes, y los nombres
`Christo` → `Cristo`, `Jesu-Christo` → `Jesucristo`, `Moysés` → `Moisés`, `Phariséos` → `fariseos`,
`Jerusalem` → `Jerusalén`, `Seth` → `Set`. Las palabras de doble sentido se revisaron en su frase
(`mas` = pero / `más` = cantidad; `aun` = incluso / `aún` = todavía; `sabia` / `sabía`).

**Numeración distinta (Vulgata):** Sal 22,2 es Sal 21,2; Sal 110,1 es Sal 109,1; Sir 1,16 es Sir 1,20;
Sir 3,30 es Sir 3,33; Sir 24,1-12 es Sir 24,1-16 (la Vulgata tiene versículos de más en ese capítulo).
La app muestra las dos citas.

Los pasajes de capítulos enteros (por ejemplo Ct 1–8, Sir 44–50, Hb 11,1-40) no se copian: la app
invita a leerlos completos en la Biblia.

**Versículos clave de la ficha** (2026-12-23): se añadieron al final del mismo archivo los de Números,
Job, Salmos, Proverbios, Eclesiastés, Cantar y Sabiduría (el de Eclesiástico ya estaba). Mismo
método. En Sal 22,1 (Sal 23,1 hoy) no se copió el título "Salmo de David.".

## Libros completos para leer

**`torres-amat-1882-marcos.tsv`** (2026-12-23): los 677 versículos de Marcos (tomo IV, imágenes 46 a
66), copiados de la foto de cada página y comparados palabra por palabra con el OCR de Internet
Archive; donde no coincidían se volvió a mirar la foto. Lo que va *entre asteriscos* está en cursiva
en el libro: son palabras que Torres Amat añadió para explicar. No se copiaron los resúmenes de cada
capítulo ni las notas al pie.

`node scripts/biblia/armar.mjs marcos` arma `data/estudiar/biblia/marcos.json`. Las reglas de
ortografía están en `scripts/biblia/ortografia.mjs`, y las palabras de doble sentido revisadas en su
frase, en `scripts/biblia/marcos.json`. El programa se detiene si alguna palabra deja de ser la misma.
Los nombres se escriben como hoy (`Capharnaum` → `Cafarnaúm`, `Joseph` → `José`), `espiró` pasa a
`expiró`, y las frases en arameo quedan como están impresas (`Talitha cumi`, `Ephphetha`).

**Numeración (Vulgata):** Mc 4,40 es 4,40-41 en otras Biblias; 8,39 es 9,1; y 9,1-49 es 9,2-50.

**`torres-amat-1882-juan.tsv`** (2026-12-23): los 879 versículos de Juan (tomo IV, imágenes 106 a
133), con el mismo método. En Jn 2,22 el libro dice "paladras", error de imprenta: se escribió
"palabras". En Jn 4,44 no se ve el punto final en la foto y se puso. Las palabras de doble sentido
están en `scripts/biblia/juan.json`.

**Numeración de Juan (Vulgata):** Jn 6,51-52 es 6,51 en otras Biblias, y 6,53-72 es 6,52-71; Jn 11,56
es 11,56-57.

**`torres-amat-1882-mateo.tsv`** (2026-12-24): los 1.070 versículos de Mateo (tomo IV, imágenes 10 a
43), con el mismo método. **`torres-amat-1882-lucas.tsv`** (2026-12-24): los 1.151 versículos de Lucas
(tomo IV, imágenes 67 a 103). La comparación con el OCR es automática y no alcanza a emparejar todos
los tramos (las dos columnas se mezclan en el OCR): donde emparejó, las diferencias eran errores del
OCR. En Lc 22,4 el libro dice "de as guardias", error de imprenta: se escribió "de las guardias".
Las palabras de doble sentido están en `scripts/biblia/mateo.json` y `lucas.json`. En Mt 6,25 se
escribe "Qué, ¿no vale..." con coma, igual que en "Hablando con Dios"; el libro no la trae.

**Numeración de Mateo (Vulgata):** Mt 17,14 es 17,14-15 en otras Biblias, y 17,15-26 es 17,16-27.
En Lucas la cuenta de versículos por capítulo es la de las Biblias de hoy.

**`torres-amat-1882-hechos.tsv`** (2026-12-24): los 1.004 versículos de Hechos (tomo IV, imágenes 136
a 180), con el mismo método. Las palabras de doble sentido están en `scripts/biblia/hechos.json`. En
Hch 14,1 el libro imprime «synanoga» (errata) y se copió «synagoga». Numeración distinta a la de
otras Biblias: Hch 7,55 es 7,55-56 (desde ahí, un número menos; 7,59 trae además la frase sobre
Saulo de 8,1), y Hch 14,6 es 14,6-7.

**`torres-amat-1882-romanos.tsv`** (2026-12-24): los 433 versículos de Romanos (tomo IV, imágenes
181 a 206), copiados de las fotos y comparados con el texto digital. Los cambios de ortografía salen
de `scripts/biblia/ortografia.mjs`. La numeración coincide con la de otras Biblias.

**`torres-amat-1882-1-corintios.tsv`** (2026-12-24): los 437 versículos de 1 Corintios (tomo IV,
imágenes 207 a 228), copiados de las fotos y comparados con el texto digital. La numeración coincide
con la de otras Biblias.

**`torres-amat-1882-2-corintios.tsv`** (2026-12-24): los 255 versículos de 2 Corintios (tomo IV,
imágenes 229 a 244), copiados de las fotos y comparados con el texto digital. El capítulo 13 tiene 13
versículos, como la Vulgata (otras Biblias cuentan 13 o 14 según la edición).

**`torres-amat-1882-galatas.tsv`** (2026-12-24): los 149 versículos de Gálatas (tomo IV, imágenes
245 a 253), copiados de las fotos y comparados con el texto digital. En Gál 6,8 el libro imprime
“siempra” (errata): se escribió “siembra”. La numeración coincide con la de otras Biblias.
