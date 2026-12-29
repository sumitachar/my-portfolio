/** Abstract "app window" artwork for private work without public screenshots. */
export default function MockArt({ project }) {
  return (
    <div className={`relative h-full w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br ${project.gradient}`}>
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{ backgroundImage: 'linear-gradient(#fff3 1px, transparent 1px), linear-gradient(90deg, #fff3 1px, transparent 1px)', backgroundSize: '28px 28px' }}
      />
      <div className="absolute left-[9%] top-[16%] w-[82%] rounded-xl bg-[#1c1c1f] border border-white/[0.08] shadow-2xl shadow-black/40 overflow-hidden">
        <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/[0.06]">
          <span className="w-2 h-2 rounded-full bg-white/15" />
          <span className="w-2 h-2 rounded-full bg-white/15" />
          <span className="w-2 h-2 rounded-full bg-white/15" />
          <span className="ml-3 h-2.5 flex-1 rounded bg-white/[0.06]" />
        </div>
        <div className="grid grid-cols-[30%_1fr] gap-3 p-3">
          <div className="space-y-2">{[0, 1, 2, 3].map((i) => <div key={i} className={`h-2 rounded ${i === 0 ? 'bg-primary-500/70' : 'bg-white/10'}`} />)}</div>
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="h-8 rounded-md bg-white/[0.06]" />)}</div>
            <div className="h-14 rounded-md bg-white/[0.04] flex items-end gap-1 p-2">
              {[40, 65, 50, 80, 60, 95, 70].map((h, i) => <span key={i} className="flex-1 rounded-sm bg-primary-500/60" style={{ height: `${h}%` }} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
