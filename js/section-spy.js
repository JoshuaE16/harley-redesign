/** Marca en el menú la sección que ocupa el centro de la ventana. */
export function initSectionSpy(links) {
  const linkBySection = new Map([...links].map((link) => [document.querySelector(link.hash), link]));
  const observer = new IntersectionObserver(
    (entries) => entries.forEach(({ target, isIntersecting }) => {
      const link = linkBySection.get(target);
      if (isIntersecting) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }),
    { rootMargin: "-50% 0px" },
  );
  linkBySection.forEach((_, section) => observer.observe(section));
}
