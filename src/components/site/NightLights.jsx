import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { nightLightsOn, onNightLights, toggleNightLights } from '../../lib/nightLights';

const INTERACTIVE = 'input, textarea, select, button, a, label, [contenteditable="true"], [role="dialog"], svg[role="img"]';
const SAG = 34;      // how far each swag of wire hangs, px
const BULBS = 4;     // per swag

/** A string of bulbs hanging in swags across the full width of a section. */
function Garland({ width, top }) {
  const { wire, bulbs } = useMemo(() => {
    const swags = Math.max(2, Math.round(width / 300));
    const w = width / swags;
    return {
      wire: Array.from({ length: swags }, (_, i) => `M${i * w} 0Q${(i + 0.5) * w} ${SAG * 2} ${(i + 1) * w} 0`).join(''),
      bulbs: Array.from({ length: swags * BULBS }, (_, n) => {
        const t = ((n % BULBS) + 0.5) / BULBS;
        return { x: (Math.floor(n / BULBS) + t) * w, y: 4 * SAG * t * (1 - t) };
      }),
    };
  }, [width]);

  return (
    <div className="night-garland" style={{ top }}>
      <svg width={width} height={SAG + 4} className="absolute left-0 top-0 overflow-visible"><path d={wire} fill="none" stroke="rgb(255 236 210 / 0.28)" strokeWidth="1.25" /></svg>
      {bulbs.map((b, i) => (
        <span key={i} className={`night-bulb ${i % 3 === 1 ? 'night-bulb-accent' : ''}`} style={{ left: b.x, top: b.y, '--i': i % 7 }} />
      ))}
    </div>
  );
}

/**
 * Night decoration. Hidden normally; a double-tap (or double-click) dims the room and lights
 * every section: a string of bulbs along the top, lamps washing the walls and a picture light
 * over each card. Sections switch on as they scroll into view. Styles live in index.css.
 */
export default function NightLights({ ready }) {
  const on = useSyncExternalStore(onNightLights, nightLightsOn);
  const [hosts, setHosts] = useState([]);
  const [width, setWidth] = useState(0);
  const [hint, setHint] = useState(false);
  const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches);

  // double-click with a mouse, double-tap on a touch screen
  useEffect(() => {
    let last = null;
    const flip = (e) => {
      if (e.target.closest?.(INTERACTIVE)) return;
      window.getSelection()?.removeAllRanges(); // a double-click also selects a word
      toggleNightLights();
      setHint(false);
    };
    const tap = (e) => {
      if (e.pointerType !== 'touch') return;
      const now = { t: e.timeStamp, x: e.clientX, y: e.clientY };
      const twice = last && now.t - last.t < 320 && Math.hypot(now.x - last.x, now.y - last.y) < 28;
      last = twice ? null : now;
      if (twice) flip(e);
    };
    window.addEventListener('dblclick', flip);
    window.addEventListener('pointerup', tap);
    return () => {
      window.removeEventListener('dblclick', flip);
      window.removeEventListener('pointerup', tap);
    };
  }, []);

  // say once that the lights exist, since nothing on the page shows them
  useEffect(() => {
    if (!ready) return;
    try { if (localStorage.getItem('night-hint')) return; localStorage.setItem('night-hint', '1'); } catch { return; }
    const show = setTimeout(() => setHint(true), 2500);
    const hide = setTimeout(() => setHint(false), 9500);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [ready]);

  // only while on: hang the lights and switch each section on as it comes into view
  useEffect(() => {
    if (!on) return;
    const sections = [...document.querySelectorAll('main > section, footer')];
    const measure = () => {
      setWidth(document.documentElement.clientWidth);
      setHosts(sections.map((el) => ({
        el: el.querySelector('[data-pin]') ?? el,
        // short strips have no room for a garland above their content
        garland: el.id === 'top' ? 70 : el.id ? 0 : null,
      })));
    };
    measure();
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.toggleAttribute('data-lit', e.isIntersecting)), { rootMargin: '-12% 0px -12% 0px' });
    sections.forEach((s) => io.observe(s));
    window.addEventListener('resize', measure);
    return () => {
      io.disconnect();
      window.removeEventListener('resize', measure);
      sections.forEach((s) => s.removeAttribute('data-lit'));
    };
  }, [on]);

  return (
    <>
      <div className="night-veil" aria-hidden="true" />
      {on && hosts.map(({ el, garland }, i) => createPortal(
        <div className="night-decor" aria-hidden="true">
          <div className={`night-wall ${i % 2 ? 'night-wall-flip' : ''}`} />
          {garland != null && <Garland width={width} top={garland} />}
        </div>, el, `night-${i}`))}

      <p className="sr-only" role="status">{on ? 'Night lights on' : ''}</p>
      <div
        role="status"
        className={`pointer-events-none fixed left-1/2 top-24 z-[47] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-[var(--line-strong)] bg-black/80 px-5 py-2.5 text-center text-sm text-white/80 shadow-xl transition-[opacity,transform] duration-500 ${hint ? 'opacity-100 translate-y-0' : 'invisible opacity-0 -translate-y-2'}`}
      >
        {touch ? 'Double-tap' : 'Double-click'} anywhere to turn on the night lights
      </div>
    </>
  );
}
