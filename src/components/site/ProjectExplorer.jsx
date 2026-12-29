import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronsLeftRight, Layers, Lock, Monitor } from 'lucide-react';
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from '../../lib/gsap';
import MockArt from './MockArt';
import RepoLinks from './RepoLinks';

const pad = (n) => String(n).padStart(2, '0');
const isLive = (p) => p.live && p.live !== '#';

/* Which layer of the app each technology belongs to. Anything unknown lands in "Interface". */
const SERVER = ['nestjs', 'express.js', 'node.js', 'socket.io', 'laravel', 'php', 'prisma', 'typeorm', 'rbac', 'api caching', 'graphql'];
const DATA = ['postgresql', 'mysql', 'mongodb', 'redis', 'firebase', 'sqlite'];
const layersOf = (tags = []) => {
  const layers = [
    { name: 'Interface', items: [] },
    { name: 'Server', items: [] },
    { name: 'Data', items: [] },
  ];
  tags.forEach((t) => {
    const k = t.toLowerCase();
    layers[SERVER.includes(k) ? 1 : DATA.includes(k) ? 2 : 0].items.push(t);
  });
  return layers.filter((l) => l.items.length);
};

const SCREEN = 94; // resting position: nearly all screenshot, with the seam still easy to grab
const STACK = 6;

/** Screenshot with the project's stack hidden behind it. Drag the seam to uncover it. */
function XRay({ project }) {
  const box = useRef(null);
  const range = useRef(null);
  const tween = useRef(null);
  const [stackShown, setStackShown] = useState(false);

  const place = (v) => {
    box.current?.style.setProperty('--seam', `${v}%`);
    if (range.current) {
      range.current.value = v;
      range.current.setAttribute('aria-valuetext', `${Math.round(v)}% screenshot, ${Math.round(100 - v)}% stack`);
    }
  };
  const glide = (to, from) => {
    tween.current?.kill();
    if (prefersReducedMotion()) { place(to); return; }
    const s = { v: from ?? Number(range.current?.value ?? SCREEN) };
    place(s.v);
    tween.current = gsap.to(s, { v: to, duration: 1.1, ease: 'expo.inOut', onUpdate: () => place(s.v) });
  };

  // a newly opened project starts as its stack and the finished screen wipes in over it
  useEffect(() => {
    glide(SCREEN, 0);
    return () => tween.current?.kill();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div
        ref={box}
        style={{ '--seam': `${SCREEN}%` }}
        className="relative aspect-[1424/769] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--color-surface-3)] select-none has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-primary-500"
      >
        {/* behind: the stack, one row per layer */}
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col justify-center gap-2 px-[7%] sm:gap-4"
          style={{ backgroundImage: 'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)', backgroundSize: '32px 32px' }}
        >
          {layersOf(project.tags).map((l, i) => (
            <div key={l.name} className="flex items-center gap-3 rounded-xl border border-[var(--line-strong)] bg-[var(--color-surface-2)] px-3 py-1.5 sm:gap-5 sm:px-5 sm:py-3.5" style={{ marginLeft: `${i * 4}%`, marginRight: `${(2 - i) * 4}%` }}>
              <span className="flex flex-1 flex-wrap justify-end gap-x-3 gap-y-0.5 font-display text-xs font-medium text-white sm:gap-x-5 sm:text-lg">
                {l.items.map((t) => <span key={t}>{t}</span>)}
              </span>
              <span className="w-12 shrink-0 text-right font-mono text-[10px] text-white/50 sm:w-16 sm:text-xs">{l.name}</span>
            </div>
          ))}
        </div>

        {/* in front: the screenshot, clipped at the seam */}
        <div className="absolute inset-0" style={{ clipPath: 'inset(0 calc(100% - var(--seam)) 0 0)' }}>
          {project.image
            ? <img src={project.image} alt={`${project.title} screenshot`} decoding="async" draggable="false" className="h-full w-full object-cover object-top" />
            : <MockArt project={project} />}
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary-500" style={{ left: 'var(--seam)' }}>
          <span className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary-500 text-on-primary shadow-lg shadow-black/30">
            <ChevronsLeftRight size={16} />
          </span>
        </div>

        <input
          ref={range}
          type="range"
          min="0"
          max="100"
          defaultValue={SCREEN}
          aria-label={`Reveal the stack behind ${project.title}`}
          onInput={(e) => { tween.current?.kill(); const v = Number(e.target.value); place(v); setStackShown(v < 50); }}
          className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>

      <button
        type="button"
        onClick={() => { setStackShown(!stackShown); glide(stackShown ? SCREEN : STACK); }}
        className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-white/65 transition-colors hover:text-white"
      >
        {stackShown ? <Monitor size={15} /> : <Layers size={15} />}
        {stackShown ? 'Show the screen' : 'Show the stack behind it'}
      </button>
    </div>
  );
}

/** Title, story and links of the selected project. */
function Details({ project, number, total, onStep }) {
  const arrow = 'grid h-11 w-11 place-items-center rounded-full border border-[var(--line-strong)] text-white transition-colors hover:border-primary-500';
  return (
    <div data-details className="flex h-full flex-col">
      <div className="flex min-h-11 items-center gap-2">
        <p className="mr-auto text-sm text-white/55">
          <span className="font-mono text-primary-400">{pad(number)}</span>
          <span className="font-mono text-white/45"> / {pad(total)}</span>
          <span className="ml-3">{project.category}</span>
        </p>
        {onStep && <button type="button" aria-label="Previous project" onClick={() => onStep(-1)} className={arrow}><ArrowLeft size={17} /></button>}
        {onStep && <button type="button" aria-label="Next project" onClick={() => onStep(1)} className={arrow}><ArrowRight size={17} /></button>}
      </div>
      <h4 className="mt-4 text-balance font-display text-3xl font-semibold leading-[1.02] tracking-[-0.035em] text-white md:text-4xl xl:text-5xl">{project.title}</h4>
      <p className="mt-4 max-w-[60ch] leading-relaxed text-white/65">{project.description}</p>
      <ul aria-label="Built with" className="mt-5 flex flex-wrap gap-2">
        {project.tags.map((t) => <li key={t} className="rounded-lg bg-white/[0.07] px-2.5 py-1 text-[13px] text-white/75">{t}</li>)}
      </ul>
      <div className="mt-7 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-7">
        {isLive(project) && (
          <a href={project.live} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary-500 px-5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-600">
            Visit site <ArrowUpRight size={15} />
          </a>
        )}
        <RepoLinks project={project} />
        {!project.github.length && (
          <a href="#contact" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line-strong)] px-5 text-sm text-white transition-colors hover:border-primary-500">
            {project.private && <Lock size={14} />} Ask me for a walkthrough
          </a>
        )}
      </div>
    </div>
  );
}

/** Stage for one project, lit by its own screenshot, with a filmstrip of every build below it. */
export default function ProjectExplorer({ items, offset }) {
  const root = useRef(null);
  const strip = useRef(null);
  const [tech, setTech] = useState(null);
  const [openId, setOpenId] = useState(items[0]?.id);

  // only technologies shared by two or more projects are useful as filters
  const filters = useMemo(() => {
    const n = new Map();
    items.forEach((p) => p.tags.forEach((t) => n.set(t, (n.get(t) ?? 0) + 1)));
    return [...n].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]);
  }, [items]);

  const shown = items.filter((p) => !tech || p.tags.includes(tech));
  const at = Math.max(0, shown.findIndex((p) => p.id === openId));
  const current = shown[at];
  const step = (d) => setOpenId(shown[(at + d + shown.length) % shown.length].id);

  // keep the selected frame visible by scrolling the strip only, never the page
  useEffect(() => {
    const el = strip.current;
    const frame = el?.querySelector('[aria-current="true"]');
    if (!frame) return;
    el.scrollTo({ left: frame.offsetLeft - (el.clientWidth - frame.offsetWidth) / 2, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [current?.id, tech]);

  // pinned sections further down measure the page, so re-measure when this one changes height
  useEffect(() => {
    let t;
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 200); });
    ro.observe(root.current);
    return () => { clearTimeout(t); ro.disconnect(); };
  }, []);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.from('[data-details] > :not(:first-child)', { y: 18, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
  }, { scope: root, dependencies: [current?.id], revertOnUpdate: true });

  if (!current) return null;
  const chip = (on) => `min-h-11 shrink-0 rounded-full px-4 text-sm transition-colors ${on ? 'bg-primary-500 text-on-primary' : 'text-white/60 hover:bg-white/[0.07] hover:text-white'}`;

  return (
    <div ref={root} id="explorer" className="mt-24 scroll-mt-24 md:mt-32">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h3 className="font-display text-4xl font-semibold tracking-[-0.035em] text-white md:text-6xl">More builds</h3>
        <p className="max-w-sm leading-relaxed text-white/55">Drag across a screen to see the stack behind it. Screens show demo data.</p>
      </div>

      <div role="group" aria-label="Filter projects by technology" className="-mx-5 mb-5 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:-mx-1 md:flex-wrap md:px-1">
        <button type="button" aria-pressed={!tech} onClick={() => setTech(null)} className={chip(!tech)}>All {items.length}</button>
        {filters.map(([t, n]) => (
          <button key={t} type="button" aria-pressed={tech === t} onClick={() => setTech(tech === t ? null : t)} className={chip(tech === t)}>{t} {n}</button>
        ))}
      </div>

      <div data-lamp className="relative isolate flex flex-col overflow-clip rounded-[28px] border border-[var(--line)] bg-[var(--color-surface-2)]">
        {/* the screenshot, heavily blurred, lights the stage in the project's own colours */}
        {current.image && (
          <img key={current.id} src={current.image} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-30 blur-[70px] saturate-150 [html.light_&]:opacity-[0.13]" />
        )}

        <div role="region" aria-label={`${current.title}, project ${at + 1} of ${shown.length}`} className="contents lg:grid lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-9 lg:p-5 lg:pr-9">
          <div className="order-1 p-3 pb-0 md:p-5 md:pb-0 lg:p-0"><XRay key={current.id} project={current} /></div>
          {/* small screens: the filmstrip sits between the screen and the details, next to what it changes */}
          <div className="order-3 px-5 pb-6 pt-5 lg:min-h-[25rem] lg:px-0 lg:py-3">
            <Details project={current} number={offset + items.indexOf(current) + 1} total={offset + items.length} onStep={shown.length > 1 ? step : null} />
          </div>
        </div>

        <div className="order-2 border-b border-[var(--line)] px-3 pb-4 md:px-5 lg:border-b-0 lg:border-t lg:py-4">
          <ul ref={strip} aria-label="Projects" className="relative flex gap-3 overflow-x-auto p-1 [scrollbar-width:none]">
            {shown.map((p) => {
              const on = p.id === current.id;
              return (
                <li key={p.id} className="w-36 shrink-0 md:w-40">
                  <button type="button" aria-current={on ? 'true' : undefined} onClick={() => setOpenId(p.id)} className="group block w-full text-left">
                    <span className={`block aspect-[1424/769] overflow-hidden rounded-xl bg-[var(--color-surface-3)] transition-[opacity,box-shadow] duration-300 ${on ? 'ring-2 ring-primary-500' : 'opacity-60 group-hover:opacity-100'}`}>
                      {p.image
                        ? <img src={p.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
                        : <span className="flex h-full items-end bg-white/[0.05] p-2.5 font-display text-sm font-medium leading-tight text-white/70">{p.category}</span>}
                    </span>
                    <span className={`mt-2 block truncate text-[13px] ${on ? 'text-white' : 'text-white/60 group-hover:text-white'}`}>{p.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className="sr-only" role="status">{`${current.title}${tech ? `. ${shown.length} projects built with ${tech}` : ''}`}</p>
    </div>
  );
}
