// LISTA DE JUEGOS
// Para sumar uno, copiá un bloque completo, de { hasta },  y cambiá los textos entre comillas.
// El primero de la lista aparece destacado, en grande. Los demás se agrupan solos por tema.
//   tema: uno ("Náutica") o varios (["Física", "Lógica"]). Los botones y los títulos salen de acá; si hay varios, se agrupa por el primero.
//   enlace: la carpeta del juego ("juegos/mi-juego/") o una dirección completa ("https://...")
//   imagen: opcional. Una captura apaisada guardada en la carpeta "imagenes".
//   boton: opcional. El texto del botón; si no lo ponés, dice "Jugar".
const JUEGOS = [
  {
    nombre: "Tinajitos",
    tema: ["Física", "Lógica"],
    descripcion: "Derribá la obra con catapulta, ballesta o trebuchet. También hay choques de esferas y circuitos de poleas.",
    enlace: "juegos/tinajitos/",
    imagen: "imagenes/tinajitos.jpg",
  },
  {
    nombre: "A toda vela",
    tema: "Náutica",
    descripcion: "Vela ligera y kitesurf en 27 temas: primero ves la maniobra y después la hacés vos.",
    enlace: "https://fundaciondd.github.io/atodavela/",
    imagen: "imagenes/a-toda-vela.svg",
  },
  {
    nombre: "Ejercicios náuticos",
    tema: "Náutica",
    descripcion: "Once recorridos para mirar, pensar y navegar en pantalla antes de salir al agua.",
    enlace: "juegos/ejercicios-nauticos/",
    imagen: "imagenes/ejercicios-nauticos.svg",
  },
  {
    nombre: "Detectives de la colmena",
    tema: "Apicultura",
    descripcion: "Veinte desafíos para distinguir a la reina, las obreras y los zánganos.",
    enlace: "https://www.fundaciondd.org.ar/apps/apicultura/juego-1-detectives-de-la-colmena",
    imagen: "imagenes/detectives-de-la-colmena.jpg",
  },
  {
    nombre: "Misión Apiario",
    tema: "Apicultura",
    descripcion: "Elegí entre cinco terrenos dónde poner una colmena y mirá cómo le va en las cuatro estaciones.",
    enlace: "https://www.fundaciondd.org.ar/apps/apicultura/juego-2-misi%C3%B3n-apiario",
    imagen: "imagenes/mision-apiario.jpg",
  },
  {
    nombre: "El viaje del néctar",
    tema: "Apicultura",
    descripcion: "Seguí el néctar desde la flor hasta la miel madura y decidí cuándo cosechar.",
    enlace: "https://www.fundaciondd.org.ar/apps/apicultura/juego-3-el-viaje-del-n%C3%A9ctar",
    imagen: "imagenes/viaje-del-nectar.jpg",
  },
  {
    nombre: "Guardianes del microclima",
    tema: "Apicultura",
    descripcion: "Ocho situaciones para entender cómo las abejas regulan la temperatura de la colmena.",
    enlace: "https://www.fundaciondd.org.ar/apps/apicultura/juego-4-guardianes-del-microclima",
    imagen: "imagenes/guardianes-del-microclima.jpg",
  },
  {
    nombre: "Miel en equilibrio",
    tema: "Apicultura",
    descripcion: "Manejá un apiario durante cuatro estaciones: producción, precios, envases y ventas.",
    enlace: "https://www.fundaciondd.org.ar/apps/apicultura/juego-5-miel-en-equilibrio",
    imagen: "imagenes/miel-en-equilibrio.jpg",
  },
  {
    nombre: "Colmena de juegos",
    tema: "Apicultura",
    descripcion: "Seis juegos con la abejita Mielina para llegar a primer grado: letras, sonidos, números y trazos.",
    enlace: "https://www.fundaciondd.org.ar/apps/colmenadejuegos",
    imagen: "imagenes/colmena-de-juegos.svg",
  },
  {
    nombre: "Circuito de Ingenio 2026",
    tema: "Lógica",
    descripcion: "Cinco desafíos seguidos y contra reloj: sujiko, sudoku, kenken, lógica y pensamiento lateral.",
    enlace: "https://www.fundaciondd.org.ar/apps/circuito-de-ingenio-2026",
    imagen: "imagenes/circuito-de-ingenio.svg",
  },
  {
    nombre: "Fórmulas",
    tema: "Lógica",
    descripcion: "Elegí una fórmula de secundaria, cargá los datos y mirá el procedimiento paso a paso.",
    enlace: "juegos/formulas/",
    imagen: "imagenes/formulas.svg",
    boton: "Abrir",
  },
  {
    nombre: "Entender la dislexia",
    tema: "Inclusión",
    descripcion: "Ponete por un rato en el lugar de quien lee con esfuerzo. Es para conocer y empatizar, no un diagnóstico.",
    enlace: "juegos/dislexia/",
    imagen: "imagenes/dislexia.svg",
    boton: "Abrir",
  },
  {
    nombre: "Entender la discalculia",
    tema: "Inclusión",
    descripcion: "Ponete por un rato en el lugar de quien vive los números con esfuerzo. Es para conocer y empatizar, no un diagnóstico.",
    enlace: "juegos/discalculia/",
    imagen: "imagenes/discalculia.svg",
    boton: "Abrir",
  },
];
