import { AlertOctagon, AlertTriangle, Info, ShieldAlert } from 'lucide-react';

const RISK_STYLES = {
  Low: {
    pill: 'bg-green-500/15 text-green-300 border-green-500/35',
    Icon: Info,
  },
  Medium: {
    pill: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    Icon: AlertTriangle,
  },
  High: {
    pill: 'bg-red-500/15 text-red-300 border-red-500/40',
    Icon: ShieldAlert,
  },
  Critical: {
    pill: 'bg-red-600/20 text-red-200 border-red-400/50',
    Icon: AlertOctagon,
  },
};

export default function RiskBadge({ level = 'Medium', size = 'md' }) {
  const { pill, Icon } = RISK_STYLES[level] || RISK_STYLES.Medium;
  const sizing = size === 'sm' ? 'px-2.5 py-0.5 text-xs gap-1.5' : 'px-3 py-1 text-xs font-semibold gap-2';

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${pill} ${sizing}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{level} Risk</span>
    </span>
  );
}
