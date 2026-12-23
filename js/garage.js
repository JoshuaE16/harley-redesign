const SWIPE_MIN_PX = 40;

function createThumbnail(bike) {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", bike.querySelector("h3").textContent);
  const image = bike.querySelector("img").cloneNode();
  button.append(image);
  return button;
}

function onSwipe(element, callback) {
  let startX = 0;
  element.addEventListener("pointerdown", (event) => { startX = event.clientX; });
  element.addEventListener("pointerup", (event) => {
    const distance = event.clientX - startX;
    if (Math.abs(distance) >= SWIPE_MIN_PX) callback(distance < 0 ? 1 : -1);
  });
  // Evita que el navegador arrastre la foto en lugar de pasar de moto.
  element.addEventListener("dragstart", (event) => event.preventDefault());
}

export function initGarage(garage) {
  const list = garage.querySelector(".bikes");
  const nav = garage.querySelector(".garage-nav");
  const status = garage.querySelector('[role="status"]');
  const bikes = [...list.children];
  const buttons = bikes.map(createThumbnail);
  let currentIndex = 0;

  const show = (index) => {
    bikes.forEach((bike, i) => {
      bike.classList.toggle("is-leaving", i === currentIndex && i !== index);
      bike.classList.toggle("is-current", i === index);
      buttons[i].setAttribute("aria-pressed", String(i === index));
    });
    garage.dataset.tone = bikes[index].dataset.tone;
    currentIndex = index;
  };

  const select = (index) => {
    if (index === currentIndex) return;
    show(index);
    const bike = bikes[index];
    status.textContent = `${bike.querySelector("h3").textContent}. ${bike.querySelector("p").textContent}`;
  };

  bikes.forEach((bike) => {
    const name = bike.querySelector("h3");
    name.style.setProperty("--letters", name.textContent.length);
    bike.addEventListener("animationend", ({ animationName }) => {
      if (animationName === "leave") bike.classList.remove("is-leaving");
    });
  });
  nav.append(...buttons);
  nav.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) select(buttons.indexOf(button));
  });
  onSwipe(list, (step) => select((currentIndex + step + bikes.length) % bikes.length));

  garage.classList.add("is-stage");
  nav.hidden = false;
  show(0);
}
