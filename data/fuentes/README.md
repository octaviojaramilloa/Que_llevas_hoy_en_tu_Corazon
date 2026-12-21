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
