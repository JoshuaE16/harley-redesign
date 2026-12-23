import { initGarage } from "./garage.js";
import { initPicker } from "./picker.js";
import { initRoute } from "./route.js";
import { initSectionSpy } from "./section-spy.js";

document.querySelectorAll(".route").forEach(initRoute);
// El selector copia las motos del garaje antes de que este las convierta en escenario.
initPicker(document.querySelector(".picker"), document.querySelectorAll(".bikes li"));
initGarage(document.querySelector(".garage"));
initSectionSpy(document.querySelectorAll(".site-nav a"));
