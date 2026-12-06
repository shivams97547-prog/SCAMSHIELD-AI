import { Info } from 'lucide-react';

const LEVEL_COLORS = {
  Low: { stroke: '#22C55E', text: 'text-green-300', bar: 'bg-green-500' },
  Medium: { stroke: '#F59E0B', text: 'text-amber-300', bar: 'bg-amber-500' },
  High: { stroke: '#EF4444', text: 'text-red-300', bar: 'bg-red-500' },
  Critical: { stroke: '#F87171', text: 'text-red-200', bar: 'bg-red-500' },
};

export default function RiskMeter({ score = 0, riskLevel = 'Low' }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const palette = LEVEL_COLORS[riskLevel] || LEVEL_COLORS.Low;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="panel-surface p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Indicator Risk Score
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className={`font-display text-4xl font-bold ${palette.text}`}>
              {clamped}
            </span>
            <span className="font-mono text-sm text-slate-400">/ 100</span>
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Severity Tier: <span className={`font-semibold ${palette.text}`}>{riskLevel}</span>
          </p>
        </div>

        <div className="relative h-28 w-28 shrink-0">
          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(30, 45, 71, 0.9)" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={palette.stroke}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-[10px] tracking-wider text-slate-400">SCORE</span>
            <span className="font-mono text-sm font-semibold text-white">{clamped}</span>
          </div>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-abyss-900">
        <div
          className={`h-full rounded-full transition-all duration-500 ${palette.bar}`}
          style={{ width: `${clamped}%` }}
        />
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-electric-500/25 bg-abyss-900/90 p-3 text-xs leading-relaxed text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric-400" />
        <p>
          <strong className="text-white">Transparent Score Disclaimer:</strong> This
          score reflects the strength of detected linguistic and structural warning signs—it
          is <strong>not</strong> a statistical probability of fraud, and an absence of
          warnings never guarantees safety.
        </p>
      </div>
    </div>
  );
}
