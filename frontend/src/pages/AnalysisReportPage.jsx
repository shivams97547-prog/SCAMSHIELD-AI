import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  HelpCircle,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import RiskMeter from '../components/RiskMeter';
import SafetyNotice from '../components/SafetyNotice';
import { useReports } from '../context/ReportContext';

const SEVERITY_ACCENT = {
  Low: 'border-l-2 border-l-green-500/70',
  Medium: 'border-l-2 border-l-amber-500/80',
  High: 'border-l-2 border-l-red-500/80',
  Critical: 'border-l-2 border-l-red-400',
};

export default function AnalysisReportPage() {
  const { reports, activeReport, selectReport } = useReports();

  if (!activeReport) {
    return (
      <div className="panel-surface p-8 text-center space-y-4">
        <p className="text-sm text-slate-300">No inspection report selected yet.</p>
        <Link
          to="/scan/message"
          className="inline-flex items-center gap-2 rounded-xl bg-electric-500 px-4 py-2 text-sm font-semibold text-white"
        >
          Open Message Scanner
        </Link>
      </div>
    );
  }

  const warningList = activeReport.warningSigns || activeReport.warnings || [];
  const uncertaintyText =
    activeReport.uncertaintyNotes ||
    activeReport.uncertaintyNote ||
    'Assessment is based solely on the submitted input. Absence of warnings never guarantees safety.';
  const guidance = activeReport.actionableGuidance || null;
  const flatRecommendations = activeReport.recommendations || [];

  return (
    <div className="space-y-6">
      <div className="panel-surface p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-xs text-slate-300">
          <FileText className="h-4 w-4 text-electric-400 shrink-0" />
          <span className="font-medium text-white">Inspecting Report:</span>
          <span className="text-slate-400">{activeReport.analyzedAt}</span>
        </div>

        <label className="flex min-w-0 items-center gap-2 text-xs">
          <span className="text-slate-400 shrink-0">Switch case:</span>
          <select
            value={activeReport.id}
            onChange={(e) => selectReport(e.target.value)}
            className="min-w-0 max-w-full sm:max-w-xs rounded-lg border border-abyss-700 bg-abyss-900 px-3 py-1.5 text-xs text-slate-100 focus:border-electric-500 focus:outline-none"
          >
            {reports.map((rep) => (
              <option key={rep.id} value={rep.id}>
                [{rep.riskLevel}] {rep.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div key={activeReport.id} className="fade-up-in grid gap-6 lg:grid-cols-12">
        <div className="panel-elevated min-w-0 p-5 sm:p-6 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-abyss-700 bg-abyss-900 px-2.5 py-0.5 font-mono text-xs text-electric-300">
                {activeReport.channel}
              </span>
              {activeReport.verdictLabel && (
                <span className="text-xs font-medium text-electric-200">
                  {activeReport.verdictLabel}
                </span>
              )}
              {!activeReport.verdictLabel && activeReport.confidenceStatus && (
                <span className="text-xs text-slate-400">{activeReport.confidenceStatus}</span>
              )}
            </div>
            <RiskBadge level={activeReport.riskLevel} />
          </div>

          <h1 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
            {activeReport.title}
          </h1>

          <p className="text-sm leading-relaxed text-slate-200">{activeReport.summary}</p>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Submitted Content Snapshot
            </p>
            <div className="rounded-xl border border-abyss-700 bg-abyss-900 p-3.5 font-mono text-xs leading-relaxed text-slate-300 break-words">
              {activeReport.submittedPreview}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100">
            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <p className="font-semibold text-amber-200">Evidence &amp; Uncertainty Notice</p>
              <p className="mt-0.5 text-amber-100/90">{uncertaintyText}</p>
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-5 space-y-4">
          <RiskMeter score={activeReport.riskScore} riskLevel={activeReport.riskLevel} />
          <SafetyNotice compact />
        </div>
      </div>

      <section
        key={`warnings-${activeReport.id}`}
        style={{ animationDelay: '70ms' }}
        className="fade-up-in panel-surface p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-electric-400" />
          <h2 className="font-display text-lg font-semibold text-white">
            Detected Warning Signs &amp; Why They Matter
          </h2>
        </div>

        {warningList.length === 0 ? (
          <div className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-4 text-xs leading-relaxed text-slate-300">
            No overt red-flag indicators were extracted from this input. Remember that absence of
            detected warnings does not guarantee safety—always verify the sender independently.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {warningList.map((warning, idx) => {
              const snippet = warning.evidence || warning.excerpt;
              const accent = SEVERITY_ACCENT[warning.severity] || '';
              return (
                <article
                  key={warning.id || `${warning.title}-${idx}`}
                  className={`rounded-xl border border-abyss-700 bg-abyss-900/90 p-4 space-y-2.5 transition-colors hover:border-electric-500/35 ${accent}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">{warning.title}</h3>
                    <RiskBadge level={warning.severity} size="sm" />
                  </div>
                  {snippet && (
                    <p className="rounded-lg border border-abyss-700 bg-abyss-950 px-3 py-1.5 font-mono text-xs text-electric-200 break-words">
                      &ldquo;{snippet}&rdquo;
                    </p>
                  )}
                  <p className="text-xs leading-relaxed text-slate-300">{warning.explanation}</p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section
        key={`guidance-${activeReport.id}`}
        style={{ animationDelay: '130ms' }}
        className="fade-up-in panel-surface p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-green-400" />
          <h2 className="font-display text-lg font-semibold text-white">
            Actionable Safety Guidance
          </h2>
        </div>

        {guidance ? (
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-abyss-700 border-t-2 border-t-green-500/70 bg-abyss-900/90 p-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-green-300">Do Now</p>
              <ul className="space-y-2">
                {(guidance.doNow || []).map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green-400" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-abyss-700 border-t-2 border-t-red-500/75 bg-abyss-900/90 p-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-300">Do Not Do</p>
              <ul className="space-y-2">
                {(guidance.doNotDo || []).map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed">
                    <ShieldX className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-abyss-700 border-t-2 border-t-electric-500/75 bg-abyss-900/90 p-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-electric-300">
                How to Verify
              </p>
              <ul className="space-y-2">
                {(guidance.howToVerify || []).map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-400" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {flatRecommendations.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-3 rounded-xl border border-abyss-700 bg-abyss-900/90 px-4 py-3 text-sm text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-abyss-700/80 pt-4 text-xs">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/safety-center"
              className="inline-flex items-center gap-1.5 rounded-lg border border-abyss-700 bg-abyss-900 px-3.5 py-2 font-medium text-slate-200 transition hover:border-electric-500/50 hover:text-white"
            >
              <AlertCircle className="h-3.5 w-3.5 text-electric-400" />
              Already Clicked or Shared Info?
            </Link>
            <Link
              to="/scan/message"
              className="inline-flex items-center gap-1.5 rounded-lg bg-electric-500 px-4 py-2 font-semibold text-white transition hover:bg-electric-600"
            >
              Scan Another Item
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
