export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/** Agrupa las llamadas de scroll o resize en una sola por fotograma. */
export function oncePerFrame(callback) {
  let pending = false;
  return () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      callback();
    });
  };
}
