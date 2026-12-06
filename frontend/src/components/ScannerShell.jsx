import { ArrowRight, FlaskConical, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import SafetyNotice from './SafetyNotice';

export default function ScannerShell({
  title,
  subtitle,
  icon: Icon,
  badgeText,
  samples = [],
  onLoadSample,
  onReset,
  onSubmit,
  isSubmitting = false,
  submitLabel = 'Analyze Content',
  error = '',
  children,
  aside,
}) {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-electric-500/30 bg-electric-500/10 px-3 py-1 text-xs font-medium text-electric-300">
            {Icon && <Icon className="h-3.5 w-3.5 text-electric-400" />}
            <span>{badgeText}</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300">{subtitle}</p>
        </div>

        {samples.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 mr-1 whitespace-nowrap">
              <FlaskConical className="h-3.5 w-3.5 text-electric-400" />
              Test Samples:
            </span>
            {samples.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => onLoadSample(sample)}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-abyss-700 bg-abyss-850 px-3 py-1.5 text-xs font-medium text-slate-200 transition-all duration-150 hover:-translate-y-0.5 hover:border-electric-500/50 hover:bg-abyss-800 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-500/60"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    sample.isSuspicious ? 'bg-red-400' : 'bg-green-400'
                  }`}
                />
                <span>{sample.label}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      <SafetyNotice />

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={onSubmit}
          className="panel-elevated relative min-w-0 overflow-hidden p-5 sm:p-6 lg:col-span-7 space-y-5"
        >
          {isSubmitting && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-abyss-900"
            >
              <div className="scan-progress-bar h-full w-2/5 bg-gradient-to-r from-transparent via-electric-400 to-transparent" />
            </div>
          )}
          {children}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs leading-relaxed text-red-200"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-abyss-700/80 pt-4">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-2 rounded-xl border border-abyss-700 bg-abyss-900 px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Form
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-electric-500 px-5 py-2.5 text-sm font-semibold text-white shadow-cyber-strong transition-all duration-200 hover:-translate-y-0.5 hover:bg-electric-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing Content...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {submitLabel}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        <aside className="min-w-0 space-y-5 lg:col-span-5">{aside}</aside>
      </div>
    </div>
  );
}
