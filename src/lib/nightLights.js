/** Night lights are a decoration the visitor switches on; every visit starts with them off. */
let on = false;
let changedAt = 0;

export const nightLightsOn = () => on;

export function toggleNightLights() {
  // phones can report one double-tap twice (as taps and as a dblclick)
  const now = performance.now();
  if (now - changedAt < 450) return;
  changedAt = now;
  on = !on;
  document.documentElement.classList.toggle('night-lights', on);
  window.dispatchEvent(new CustomEvent('nightlights', { detail: on }));
}

/** For useSyncExternalStore. */
export const onNightLights = (cb) => {
  window.addEventListener('nightlights', cb);
  return () => window.removeEventListener('nightlights', cb);
};
