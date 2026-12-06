import { ShieldCheck } from 'lucide-react';

export default function Logo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500/25 via-electric-500/10 to-abyss-850 border border-electric-500/40 shadow-cyber">
        <ShieldCheck className="h-5 w-5 text-electric-300" strokeWidth={2.1} />
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-electric-500 ring-2 ring-abyss-950"
        />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-display text-base font-bold tracking-tight text-white">
            SCAMSHIELD <span className="text-electric-500">AI</span>
          </div>
          <div className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
            Threat Explainability
          </div>
        </div>
      )}
    </div>
  );
}
