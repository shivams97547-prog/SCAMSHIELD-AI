import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  FileText,
  Gift,
  Link2,
  Mail,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import SafetyNotice from '../components/SafetyNotice';
import HoloShield3D from '../components/HoloShield3D';
import { useReports } from '../context/ReportContext';

const QUICK_SCANNERS = [
  { to: '/scan/message', title: 'Message Scanner', subtitle: 'SMS, WhatsApp, Telegram & DMs', icon: MessageSquareWarning },
  { to: '/scan/url', title: 'URL Scanner', subtitle: 'Static link & domain structure check', icon: Link2 },
  { to: '/scan/email', title: 'Email Scanner', subtitle: 'Sender spoofing & phishing lures', icon: Mail },
  { to: '/scan/offer', title: 'Fake Offer Detector', subtitle: 'Giveaways, prizes & advance fees', icon: Gift },
];

const COVERAGE_MATRIX = [
  { label: 'Phishing Messages', status: 'Live + Heuristics', detail: 'Urgency & OTP requests' },
  { label: 'Suspicious URLs', status: 'Static Only', detail: 'Subdomains & lookalikes' },
  { label: 'Fraudulent Emails', status: 'Live + Heuristics', detail: 'Sender mismatch & BEC' },
  { label: 'Fake Promotions', status: 'Live + Heuristics', detail: 'Gift cards & scarcity timers' },
  { label: 'Social Engineering', status: 'Cross-Channel', detail: 'Authority & secrecy cues' },
];

export default function DashboardPage() {
  const { reports, selectReport } = useReports();
  const navigate = useNavigate();

  const openReport = (id) => {
    selectReport(id);
    navigate('/report');
  };

  return (
    <div className="space-y-6">
      <section className="panel-elevated p-5 sm:p-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="hidden sm:block pt-1">
            <HoloShield3D variant="compact" />
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-electric-500/30 bg-electric-500/10 px-3 py-1 text-xs font-medium text-electric-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Tactical Scam Assessment Workspace</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Inspect Suspicious Content Before Acting
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              Select a specialized scanner below or review curated legitimate and suspicious
              sample reports to understand how SCAMSHIELD AI flags deception patterns.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/scan/message"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-electric-500 px-4 py-2.5 text-sm font-semibold text-white shadow-cyber-strong transition hover:bg-electric-600"
          >
            New Message Scan
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/scan/message?mode=screenshot"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-abyss-700 bg-abyss-900 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-electric-500/50 hover:text-white"
          >
            Upload Screenshot
          </Link>
          <Link
            to="/safety-center"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-abyss-700 bg-abyss-900 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-electric-500/50 hover:text-white"
          >
            <BookOpenCheck className="h-4 w-4 text-electric-400" />
            Safety Center
          </Link>
        </div>
      </section>

      <SafetyNotice compact />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">Detection Scanners</h2>
          <span className="text-xs text-slate-400">Choose input channel</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_SCANNERS.map(({ to, title, subtitle, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group panel-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-500/50 hover:bg-abyss-800/85 hover:shadow-cyber active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-500/60"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-500/15 border border-electric-500/30 text-electric-300">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-electric-300" />
              </div>
              <h3 className="mt-3.5 font-display text-sm font-semibold text-white">{title}</h3>
              <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="min-w-0 panel-surface p-5 lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Sample Cases &amp; Session Scans
              </h2>
              <p className="text-xs text-slate-400">
                Includes legitimate and suspicious examples—stored only in session memory.
              </p>
            </div>
            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric-300 hover:text-electric-200"
            >
              <FileText className="h-3.5 w-3.5" />
              Open Active Report
            </Link>
          </div>

          <div className="divide-y divide-abyss-700/80">
            {reports.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                No reports in this session yet. Launch any scanner above to inspect content.
              </p>
            ) : (
              reports.map((report) => (
                <div
                  key={report.id}
                  className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-abyss-700 bg-abyss-900 px-2 py-0.5 font-mono text-[11px] text-electric-300">
                        {report.channel}
                      </span>
                      <span className="text-xs text-slate-400">{report.analyzedAt}</span>
                    </div>
                    <p className="truncate text-sm font-semibold text-white">{report.title}</p>
                    <p className="line-clamp-1 break-all font-mono text-xs text-slate-400">
                      {report.submittedPreview}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <RiskBadge level={report.riskLevel} size="sm" />
                    <button
                      type="button"
                      onClick={() => openReport(report.id)}
                      className="rounded-lg border border-abyss-700 bg-abyss-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-all duration-150 hover:border-electric-500/50 hover:text-white active:scale-[0.98]"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <aside className="min-w-0 space-y-5 lg:col-span-4">
          <div className="panel-surface p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-electric-400" />
              <h2 className="font-display text-base font-semibold text-white">
                5-Vector Assessment Scope
              </h2>
            </div>
            <div className="space-y-2.5">
              {COVERAGE_MATRIX.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-abyss-700 bg-abyss-900/90 px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-100">{item.label}</span>
                    <span className="font-mono text-[11px] text-electric-300">{item.status}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-surface p-5 space-y-3 border-electric-500/25">
            <h3 className="font-display text-sm font-semibold text-white">
              Server-Side AI &amp; Heuristics
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              Custom scans run through static lexical heuristics and server-side Gemini AI
              analysis. Sample cases open instantly without consuming API quota.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
