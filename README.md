# Juegos de Campus.ar

Página con el catálogo de juegos, para publicar en GitHub Pages e insertar en Google Sites.

## Sumar un juego

1. Subí la carpeta del juego dentro de `juegos/`. El archivo principal tiene que llamarse `index.html`. Si el juego ya está publicado en otra dirección, salteá este paso.
2. Opcional: subí una captura apaisada a `imagenes/`.
3. Abrí `juegos.js` en GitHub, tocá el lápiz, copiá un bloque de `{` a `},` y cambiá los textos.
4. Tocá **Commit changes**. En unos minutos aparece en Campus.ar, sin tocar Google Sites.

Usá nombres de carpetas y archivos en minúscula, sin espacios ni acentos.

## Archivos

- `index.html`: la página.
- `juegos.js`: la lista de juegos. Es lo único que se edita para sumar uno.
- `juegos/`: los juegos.
- `imagenes/`: capturas, ilustraciones y símbolo de Campus.ar.
- `juegos/envios.js`: la dirección de la planilla de Google que recibe los resultados. Vacía, no se envía nada.
- `planilla/`: el código de esa planilla y los pasos para activarla.

`juegos/` incluye las copias de los juegos y apps que estaban en Netlify: Misión Colmena (5), Circuito de Ingenio, Fórmulas, Dislexia y Discalculia. En `juegos.js`, los botones de Misión Colmena y Circuito de Ingenio todavía abren sus páginas en fundaciondd.org.ar.

`juegos/mision-colmena/` es la app que reúne los cinco juegos con un solo formulario (versión 0.90). No envía datos: todo queda en el dispositivo.

Tinajitos usa la biblioteca de física Planck.js (licencia MIT, incluida en su carpeta).
