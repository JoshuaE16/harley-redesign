# Web de un fan de Harley-Davidson

Recorre la historia de la marca, la Ruta 66 y los Alpes parada a parada, y un garaje con diez motos.

**[Ver la web](https://joshuae16.github.io/harley-redesign/)**

[![Portada de la web: un motorista en la carretera y el lema Live to Ride, Ride to Live](docs/portada.jpg)](https://joshuae16.github.io/harley-redesign/)

| Ruta 66 | Los Alpes | Garaje |
| --- | --- | --- |
| ![Mapa de la Ruta 66 con la moto en Adrian, a 1.970 km](docs/ruta-66.jpg) | ![Perfil de los Alpes con la moto en el Paso Stelvio, a 2.757 m](docs/alpes.jpg) | ![Garaje con la Heritage Classic y las miniaturas de las diez motos](docs/garaje.jpg) |

> **In English:** an unofficial Harley-Davidson fan site. As you scroll, a motorcycle travels Route 66 and the Alps stop by stop, and a full-screen garage shows ten bikes. It is a redesign of a 2025 class assignment, built in plain HTML, CSS and JavaScript, with no dependencies. The site is in Spanish.

Es el rediseño de una práctica de maquetación de DAW (2025). Conserva la foto de portada, el naranja y negro, las dos rutas y el garaje, y rehace la estructura, el movimiento y el código.

## Qué tiene

- **Rutas:** al bajar por la página, la moto recorre el mapa, se dibuja el trazado y cambian los kilómetros o los metros de altura.
- **Garaje:** diez motos a pantalla completa. Se cambian con las miniaturas o deslizando el dedo.
- **Elige tu moto:** recomienda una según el viaje.

## Técnica

- HTML, CSS y JavaScript (módulos ES), sin dependencias ni compilación.
- Las paradas de cada ruta están en el HTML (`data-x`, `data-y`, `data-value`) y el mapa se genera a partir de ellas.
- Con `prefers-reduced-motion` o sin JavaScript se ve todo el contenido, sin escenas fijas.

```
index.html
css/styles.css
js/main.js          arranque
js/route.js         ruta ligada al scroll
js/route-map.js     mapa SVG de cada ruta
js/garage.js        escenario del garaje
js/picker.js        recomendador
js/section-spy.js   sección activa en el menú
js/utils.js         funciones compartidas
```

Para verla en local: `python3 -m http.server 8000` y <http://localhost:8000>.

## Datos

Los kilómetros de la Ruta 66 son aproximados: salen de las millas por estado del trazado de 1926. Las alturas de los Alpes corresponden a cada puerto o ciudad, y el perfil entre paradas es orientativo.

## Aviso

Proyecto de fan, sin ánimo de lucro y sin relación con Harley-Davidson. Las marcas y las fotos pertenecen a sus titulares. Tipografías: Big Shoulders y Barlow (licencia OFL).
