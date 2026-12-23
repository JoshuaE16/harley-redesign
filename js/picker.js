/** Recomienda una moto del garaje según el viaje elegido. */
export function initPicker(picker, bikes) {
  const result = picker.querySelector(".picker-result");
  const options = [...picker.querySelectorAll('input[name="viaje"]')];
  const bikeById = new Map([...bikes].map((bike) => [bike.dataset.bike, bike]));

  const recommend = (bikeId) => {
    const bike = bikeById.get(bikeId);
    if (!bike) throw new Error(`No hay ninguna moto "${bikeId}" en el garaje.`);
    const heading = document.createElement("h3");
    heading.textContent = bike.querySelector("h3").textContent;
    const description = document.createElement("p");
    description.textContent = bike.querySelector("p").textContent;
    const text = document.createElement("div");
    text.append(heading, description);
    result.dataset.tone = bike.dataset.tone;
    result.replaceChildren(text, bike.querySelector("img").cloneNode());
  };

  picker.addEventListener("change", ({ target }) => recommend(target.value));
  picker.querySelector("form").addEventListener("submit", (event) => event.preventDefault());

  const initial = options.find((option) => option.checked) ?? options[1];
  initial.checked = true;
  recommend(initial.value);
  picker.hidden = false;
}
