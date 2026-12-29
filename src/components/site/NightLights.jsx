import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { nightLightsOn, onNightLights, toggleNightLights } from '../../lib/nightLights';

const INTERACTIVE = 'input, textarea, select, button, a, label, [contenteditable="true"], [role="dialog"], svg[role="img"]';

/* Each section is a room with its own light piece and its own pair of colours. */
const ROOMS = {
  top: { light: 'halo', colours: ['--aqua', '--peach'] },
  services: { light: 'window', colours: ['--peach', '--aqua'] },
  work: { light: 'beams', colours: ['--sky-light', '--aqua'] },
  process: { light: 'tubes', colours: ['--aqua', '--peach'] },
  about: { light: 'sunset', colours: ['--peach', '--sky-light'] },
  experience: { light: 'window', colours: ['--sky-light', '--peach'] },
  skills: { light: 'beams', colours: ['--aqua', '--peach'] },
  faq: { light: 'halo', colours: ['--peach', '--sky-light'] },
  contact: { light: 'sunset', colours: ['--peach', '--aqua'] },
};
const PLAIN = { light: null, colours: ['--sky-light', '--aqua'] }; // short strips and the footer: a wash of light only

/** Ring lamp that draws itself. */
const Halo = () => (
  <svg className="night-halo" viewBox="0 0 400 400" fill="none">
    <circle className="night-halo-glow" cx="200" cy="200" r="150" pathLength="1" />
    <circle className="night-halo-core" cx="200" cy="200" r="150" pathLength="1" />
  </svg>
);

/** Light falling through a window, with a plant swaying in it. */
const FROND = 'M0 0C10-34 8-78-8-120C-26-82-24-36 0 0Z';
const WindowLight = () => (
  <svg className="night-window" viewBox="0 0 420 520">
    <g className="night-panes">
      {[0, 1, 2].flatMap((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={c * 212} y={r * 176} width="200" height="164" rx="3" />))}
    </g>
    <g className="night-plant" transform="translate(300 540)">
      {[-62, -40, -20, 0, 18, 38, 60].map((deg, i) => <path key={deg} d={FROND} transform={`rotate(${deg}) scale(${2.5 - Math.abs(3 - i) * 0.22})`} />)}
    </g>
  </svg>
);

const LIGHTS = {
  halo: Halo,
  window: WindowLight,
  sunset: () => <div className="night-sunset" />,
  beams: () => <div className="night-beams"><i /><i /><i /></div>,
  tubes: () => <div className="night-tubes"><i /><i /><i /></div>,
};

/**
 * Night lighting. Hidden normally; a double-tap (or double-click) spreads night out from the
 * tap and lights every section with its own piece: a ring lamp, window light, ceiling beams,
 * light tubes or a sunset lamp. Cards are lit from behind in the room's colours. Sections
 * switch on as they scroll into view. Styles live in index.css.
 */
export default function NightLights({ ready }) {
  const on = useSyncExternalStore(onNightLights, nightLightsOn);
  const [hosts, setHosts] = useState([]);
  const [hint, setHint] = useState(false);
  const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches);

  // double-click with a mouse, double-tap on a touch screen
  useEffect(() => {
    let last = null;
    const flip = (e) => {
      if (e.target.closest?.(INTERACTIVE)) return;
      window.getSelection()?.removeAllRanges(); // a double-click also selects a word
      toggleNightLights(e.clientX, e.clientY);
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
    const show = setTimeout(() => setHint(!nightLightsOn()), 2500);
    const hide = setTimeout(() => setHint(false), 9500);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [ready]);

  // only while on: place the lights and switch each section on as it comes into view
  useEffect(() => {
    if (!on) return;
    const sections = [...document.querySelectorAll('main > section, footer')];
    const place = requestAnimationFrame(() => setHosts(sections.map((section) => {
      const room = ROOMS[section.id] ?? PLAIN;
      section.style.setProperty('--room', `var(${room.colours[0]})`);
      section.style.setProperty('--room-2', `var(${room.colours[1]})`);
      return { el: section.querySelector('[data-pin]') ?? section, light: room.light };
    })));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.toggleAttribute('data-lit', e.isIntersecting)), { rootMargin: '-12% 0px -12% 0px' });
    sections.forEach((s) => io.observe(s));
    return () => {
      cancelAnimationFrame(place);
      io.disconnect();
      sections.forEach((s) => s.removeAttribute('data-lit'));
    };
  }, [on]);

  return (
    <>
      <div className="night-veil" aria-hidden="true" />
      {on && hosts.map(({ el, light }, i) => {
        const Light = LIGHTS[light];
        return createPortal(
          <div className="night-decor" aria-hidden="true">
            <div className="night-wall" />
            {Light && <Light />}
          </div>, el, `night-${i}`);
      })}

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
