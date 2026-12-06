import { LockKeyhole, ShieldAlert } from 'lucide-react';

export default function SafetyNotice({ compact = false }) {
  return (
    <div className="rounded-xl border border-electric-500/25 bg-abyss-900/95 px-4 py-3.5 text-xs text-slate-300">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-electric-500/25 bg-electric-500/12 text-electric-300">
          {compact ? <LockKeyhole className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
        </div>
        <div className="space-y-1 leading-relaxed">
          <p className="font-semibold text-white">
            Zero-Credential &amp; No-Auto-Visit Safeguard
          </p>
          <p className="text-slate-300">
            Never paste real passwords, OTPs, PINs, or banking numbers. SCAMSHIELD AI inspects
            text and URL structure statically—it never visits or fetches submitted links.
          </p>
        </div>
      </div>
    </div>
  );
}
