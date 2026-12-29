/** Night lights are a decoration the visitor switches on; every visit starts with them off. */
let on = false;
let changedAt = 0;

export const nightLightsOn = () => on;

/** x, y: where the visitor tapped, so the light can spread from there. */
export function toggleNightLights(x = window.innerWidth / 2, y = 0) {
  // phones can report one double-tap twice (as taps and as a dblclick)
  const now = performance.now();
  if (now - changedAt < 450) return;
  changedAt = now;
  on = !on;
  const html = document.documentElement;
  html.style.setProperty('--tap', `${Math.round(x)}px ${Math.round(y)}px`);
  html.classList.toggle('night-lights', on);
  window.dispatchEvent(new CustomEvent('nightlights', { detail: on }));
}

/** For useSyncExternalStore. */
export const onNightLights = (cb) => {
  window.addEventListener('nightlights', cb);
  return () => window.removeEventListener('nightlights', cb);
};
