const SVG_NS = "http://www.w3.org/2000/svg";
// Las coordenadas del HTML van sobre una cuadrícula de 1000 x 250; el mapa las ajusta a su tamaño real.
const GRID = { width: 1000, height: 250 };
const MARGIN_TOP_PX = 26;
const MARGIN_BOTTOM_PX = 30;

const LABEL_POSITIONS = {
  below: { dx: 0, dy: 30, anchor: "middle" },
  // En un valle el nombre va dentro de la montaña, en blanco.
  inside: { dx: 0, dy: 28, anchor: "middle", className: "map-label is-inside" },
  above: { dx: 0, dy: -18, anchor: "middle" },
  left: { dx: -20, dy: 5, anchor: "end" },
  right: { dx: 20, dy: 5, anchor: "start" },
  start: { dx: 14, dy: -18, anchor: "end" },
  end: { dx: 0, dy: -18, anchor: "middle" },
};

function createSvg(name, attributes = {}, parent) {
  const element = document.createElementNS(SVG_NS, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  parent?.append(element);
  return element;
}

const toPoint = (x, y, value) => ({ x: Number(x), y: Number(y), value: Number(value) });
const toPolyline = (points) => points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Lee las paradas del HTML. Cada tramo incluye los puntos intermedios de data-via ("x,y,valor"). */
export function readLegs(stops) {
  const points = stops.map(({ dataset }) => toPoint(dataset.x, dataset.y, dataset.value));
  return points.slice(1).map((end, index) => {
    const via = stops[index + 1].dataset.via?.split(" ").map((point) => toPoint(...point.split(","))) ?? [];
    return [points[index], ...via, end];
  });
}

/** Punto situado a una fracción (0 a 1) de la longitud del tramo, y lo recorrido hasta él. */
function travelLeg(leg, fraction) {
  const lengths = leg.slice(1).map((point, i) => Math.hypot(point.x - leg[i].x, point.y - leg[i].y));
  let remaining = fraction * lengths.reduce((total, length) => total + length, 0);
  let i = 0;
  while (i < lengths.length - 1 && remaining > lengths[i]) {
    remaining -= lengths[i];
    i += 1;
  }
  const t = Math.min(remaining / lengths[i], 1);
  const [from, to] = [leg[i], leg[i + 1]];
  const mix = (key) => from[key] + (to[key] - from[key]) * t;
  const point = { x: mix("x"), y: mix("y"), value: mix("value") };
  return { point, travelled: [...leg.slice(0, i + 1), point] };
}

export function createRouteMap(container, stops, { withMountains }) {
  const legs = readLegs(stops);
  const allPoints = [legs[0][0], ...legs.flatMap((leg) => leg.slice(1))];
  const svg = createSvg("svg");
  const mountains = withMountains ? createSvg("polygon", { class: "map-rock" }, svg) : null;
  const base = createSvg("polyline", { class: "map-base" }, svg);
  const done = createSvg("polyline", { class: "map-done" }, svg);
  const marks = stops.map((stop, i) => {
    const circle = createSvg("circle", { class: "map-stop", r: 8 }, svg);
    const label = LABEL_POSITIONS[stop.dataset.label ?? "below"];
    const text = createSvg("text", { class: label.className ?? "map-label" }, svg);
    text.textContent = stop.querySelector("h3").textContent;
    return { circle, text, point: legs[i]?.[0] ?? legs.at(-1).at(-1), label };
  });
  let size = { width: GRID.width, height: GRID.height };
  container.append(svg);

  const toPixels = ({ x, y }) => ({
    x: (x / GRID.width) * size.width,
    y: MARGIN_TOP_PX + (y / GRID.height) * (size.height - MARGIN_TOP_PX - MARGIN_BOTTOM_PX),
  });
  const setPoints = (shape, points) => shape.setAttribute("points", toPolyline(points));

  /** Recoloca el mapa entero. Hay que llamarla al empezar y cada vez que cambia el tamaño. */
  const resize = () => {
    size = { width: svg.clientWidth, height: svg.clientHeight };
    svg.setAttribute("viewBox", `0 0 ${size.width} ${size.height}`);
    const line = allPoints.map(toPixels);
    setPoints(base, line);
    if (mountains) setPoints(mountains, [...line, { x: line.at(-1).x, y: size.height }, { x: line[0].x, y: size.height }]);
    marks.forEach(({ circle, text, point, label }) => {
      const { x, y } = toPixels(point);
      circle.setAttribute("cx", x);
      circle.setAttribute("cy", y);
      text.setAttribute("x", x + label.dx);
      text.setAttribute("y", y + label.dy);
      text.setAttribute("text-anchor", label.anchor);
    });
  };

  /** Dibuja el recorrido hasta la posición (2.5 = a mitad de camino entre la tercera y la cuarta parada). */
  const drawTo = (position) => {
    const legIndex = Math.min(Math.floor(position), legs.length - 1);
    const { point, travelled } = travelLeg(legs[legIndex], position - legIndex);
    const previous = legs.slice(0, legIndex).flatMap((leg) => leg.slice(0, -1));
    setPoints(done, [...previous, ...travelled].map(toPixels));
    marks.forEach(({ circle, text }, i) => {
      circle.classList.toggle("is-reached", i <= position + 0.001);
      text.classList.toggle("is-current", i === Math.round(position));
    });
    return { value: point.value, progress: point.x / GRID.width };
  };

  return { drawTo, resize };
}
