import { createRouteMap } from "./route-map.js";
import { clamp, oncePerFrame, prefersReducedMotion } from "./utils.js";

const REST = 0.22;
// Ancho de una línea y su hueco en la carretera (7.5rem en el CSS).
const ROAD_PATTERN_PX = 120;
const numberFormat = new Intl.NumberFormat("es-ES", { useGrouping: "always" });

/** Convierte un avance continuo en pasos: la moto descansa en cada parada antes de seguir. */
function restOnEachStop(position) {
  const stop = Math.floor(position);
  const move = clamp((position - stop - REST) / (1 - 2 * REST), 0, 1);
  return stop + move * move * (3 - 2 * move);
}

export function initRoute(section) {
  const stage = section.querySelector(".route-stage");
  const bike = section.querySelector(".route-bike");
  const counter = section.querySelector(".route-counter");
  const counterValue = counter.querySelector("span");
  const stops = [...section.querySelectorAll(".stops li")];
  const lastStop = stops.length - 1;
  const map = createRouteMap(section.querySelector(".route-map"), stops, {
    withMountains: section.classList.contains("route-alps"),
  });

  // Sin animaciones se muestra la ruta terminada y todas las paradas en una lista.
  if (prefersReducedMotion()) {
    const drawAll = () => {
      map.resize();
      map.drawTo(lastStop);
    };
    addEventListener("resize", oncePerFrame(drawAll));
    drawAll();
    return;
  }

  const update = () => {
    const stickyTop = parseFloat(getComputedStyle(stage).top);
    const scrolled = stickyTop - section.getBoundingClientRect().top;
    const progress = clamp(scrolled / (section.offsetHeight - stage.offsetHeight), 0, 1);
    const position = restOnEachStop(progress * lastStop);
    const { value, progress: mapProgress } = map.drawTo(position);
    const bikeX = mapProgress * (stage.offsetWidth - bike.offsetWidth);

    counterValue.textContent = numberFormat.format(Number.isInteger(position) ? value : Math.round(value));
    stage.style.setProperty("--bike-x", bikeX.toFixed(1));
    stage.style.setProperty("--roll", ((bikeX * 2) % ROAD_PATTERN_PX).toFixed(1));
    stops.forEach((stop, i) => stop.classList.toggle("is-current", i === Math.round(position)));
  };

  section.style.setProperty("--stop-count", stops.length);
  section.classList.add("is-pinned");
  counter.hidden = false;

  const scheduleUpdate = oncePerFrame(update);
  addEventListener("scroll", scheduleUpdate, { passive: true });
  // El hueco del mapa depende de la ventana y también de lo que ocupe la cabecera de la ruta.
  new ResizeObserver(oncePerFrame(() => {
    map.resize();
    update();
  })).observe(section.querySelector(".route-map"));
  bike.addEventListener("load", scheduleUpdate);
  map.resize();
  update();
}
