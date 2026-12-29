import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsap';
import { projects, showcase } from '../../data/portfolio';
import ProjectExplorer from './ProjectExplorer';
import RepoLinks from './RepoLinks';
import SectionLabel from './SectionLabel';

const host = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');
const isLive = (p) => p.live && p.live !== '#';
const pad = (n) => String(n).padStart(2, '0');

/** Live projects with a screenshot get the big panels; the rest go in the explorer. */
const splitProjects = () => {
  const featured = projects.filter((p) => p.image && isLive(p));
  return { featured, others: projects.filter((p) => !featured.includes(p)) };
};

/** Full-height panel for a live project; panels stack over each other while scrolling. */
function FeatureCard({ project, index, total }) {
  return (
    <article data-feature className="lg:sticky lg:top-[12vh] mb-6 lg:mb-[10vh]">
      <div data-feature-inner data-lamp className="relative h-full overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--color-surface-2)] grid lg:grid-cols-[0.8fr_1.6fr] items-center origin-top will-change-transform">
        {/* info */}
        <div className="relative flex flex-col justify-between gap-10 p-7 md:p-10 lg:p-12 order-2 lg:order-1">
          <div>
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">
              <span className="text-primary-400">{pad(index + 1)}</span>
              <span className="h-px w-8 bg-white/20" />
              <span>{pad(total)}</span>
              <span className="ml-auto">{project.category}</span>
            </div>
            <h3 className="mt-8 font-display text-4xl md:text-5xl xl:text-6xl font-semibold tracking-[-0.035em] text-white leading-[0.95]">{project.title}</h3>
            <p className="mt-6 max-w-md text-white/60 leading-relaxed md:text-lg">{project.description}</p>
          </div>

          <div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[var(--line)] pt-6 font-mono text-[12px]">
              <div>
                <dt className="uppercase tracking-[0.15em] text-white/35">Built with</dt>
                <dd className="mt-1.5 text-white/80">{project.tags.join(' · ')}</dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.15em] text-white/35">Status</dt>
                <dd className="mt-1.5 inline-flex items-center gap-2 text-white/80"><span className="w-1.5 h-1.5 rounded-full bg-primary-500" />Live in production</dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={project.live}
              target="_blank"
              rel="noreferrer"
              data-cursor="Visit"
              className="group inline-flex items-center gap-3 rounded-full border border-[var(--line-strong)] pl-5 pr-2 py-2 text-sm text-white hover:border-primary-500 transition-colors"
            >
              {host(project.live)}
              <span className="grid place-items-center w-8 h-8 rounded-full bg-primary-500 text-on-primary transition-transform group-hover:rotate-45">
                <ArrowUpRight size={15} />
              </span>
            </a>
            <RepoLinks project={project} />
            </div>
          </div>
        </div>

        {/* visual */}
        <a
          href={project.live}
          target="_blank"
          rel="noreferrer"
          data-cursor="Visit"
          aria-label={`Visit ${project.title}`}
          className="group relative order-1 lg:order-2 block p-3 md:p-4 lg:pl-0"
        >
          <div data-reveal className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111113] flex flex-col">
            <div className="relative z-[1] flex items-center gap-2 h-8 px-3 bg-[#18181b] border-b border-white/[0.06] shrink-0">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-white/15" />
                <span className="w-2 h-2 rounded-full bg-white/15" />
                <span className="w-2 h-2 rounded-full bg-white/15" />
              </span>
              <span className="mx-auto max-w-[60%] truncate rounded-md bg-white/[0.06] px-3 py-0.5 font-mono text-[10px] text-white/55">{host(project.live)}</span>
            </div>
            <div className="relative overflow-hidden aspect-[1424/769]">
              <img
                data-parallax
                src={project.image}
                alt={`${project.title} homepage`}
                loading="eager"
                fetchPriority="low"
                decoding="async"
                className="absolute inset-x-0 -top-[4%] h-[108%] w-full object-cover object-top transition-[filter] duration-500 group-hover:brightness-110"
              />
            </div>
          </div>
        </a>
      </div>
    </article>
  );
}

export default function Projects() {
  const root = useRef(null);
  const { featured, others } = splitProjects();
  // the two lists number their entries separately, so prefix the ids to keep them unique
  const explorer = [...showcase.map((p) => ({ ...p, id: `build-${p.id}` })), ...others.map((p) => ({ ...p, id: `project-${p.id}` }))];
  const total = featured.length + explorer.length;

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    // screenshots: clip-path reveal on enter + gentle parallax inside the frame
    q('[data-reveal]').forEach((el) => {
      gsap.fromTo(el, { clipPath: 'inset(12% 10% 12% 10% round 24px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
    });
    q('[data-parallax]').forEach((img) => {
      gsap.fromTo(img, { yPercent: -3 }, {
        yPercent: 3, ease: 'none',
        scrollTrigger: { trigger: img.closest('[data-feature]'), start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    // desktop: each panel shrinks and dims as the next one slides over it
    mm.add('(min-width: 1024px)', () => {
      const cards = q('[data-feature]');
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card.querySelector('[data-feature-inner]'), {
          scale: 0.92, opacity: 0.35, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 12%', scrub: true },
        });
      });
    });

    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} id="work" className="relative px-5 md:px-6 py-28 md:py-40">
      <div className="max-w-7xl mx-auto">
        <SectionLabel index="02" label="Selected work" />
        <div className="flex flex-wrap items-end justify-between gap-8 mb-14 md:mb-20">
          <h2 className="font-display text-white text-5xl md:text-7xl xl:text-8xl font-semibold tracking-[-0.045em] leading-[0.9]">
            Selected <span className="text-gradient">work</span>
            <sup className="ml-2 align-top font-mono text-sm md:text-base font-normal tracking-normal text-white/40">({pad(total)})</sup>
          </h2>
          <p className="max-w-sm text-white/50 leading-relaxed">
            Live products for real businesses first, then complete builds and private systems you can look inside.
          </p>
        </div>

        <div>
          {featured.map((p, i) => <FeatureCard key={p.id ?? p.slug ?? i} project={p} index={i} total={total} />)}
        </div>

        {explorer.length > 0 && <ProjectExplorer items={explorer} offset={featured.length} />}
      </div>
    </section>
  );
}
