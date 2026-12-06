import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react';
import { EMERGENCY_CHECKLIST, SAFETY_GUIDES } from '../data/samples';
import HoloShield3D from '../components/HoloShield3D';

const CATEGORIES = ['All', 'Credential Defense', 'Social Engineering', 'URL Hygiene', 'Fraud Prevention'];

export default function SafetyCenterPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [checkedSteps, setCheckedSteps] = useState({});

  const visibleGuides =
    selectedCategory === 'All'
      ? SAFETY_GUIDES
      : SAFETY_GUIDES.filter((item) => item.category === selectedCategory);

  const toggleStep = (stepKey) => {
    setCheckedSteps((prev) => ({ ...prev, [stepKey]: !prev[stepKey] }));
  };

  return (
    <div className="space-y-8">
      <section className="panel-elevated p-5 sm:p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <div className="hidden sm:block pt-1">
            <HoloShield3D variant="compact" />
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-electric-500/30 bg-electric-500/10 px-3 py-1 text-xs font-medium text-electric-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>User Safety &amp; Incident Response Guidance</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              SCAMSHIELD Safety Center
            </h1>
            <p className="max-w-2xl text-sm text-slate-300">
              Practical, plain-language defense playbooks for spotting manipulation tactics and
              immediate recovery steps if you interacted with a suspected scam.
            </p>
          </div>
        </div>

        <Link
          to="/scan/url"
          className="inline-flex items-center gap-2 self-start whitespace-nowrap rounded-xl bg-electric-500 px-4 py-2.5 text-sm font-semibold text-white shadow-cyber-strong transition hover:bg-electric-600"
        >
          Inspect a Link Safely
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-lg font-semibold text-white">
            Core Scam Defense Playbooks
          </h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.98] ${
                  selectedCategory === category
                    ? 'border-electric-500/50 bg-electric-500/20 text-white'
                    : 'border-abyss-700 bg-abyss-900 text-slate-300 hover:border-electric-500/35 hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {visibleGuides.length === 0 ? (
            <p className="panel-surface p-6 text-center text-xs text-slate-400 md:col-span-2">
              No safety playbooks match this category.
            </p>
          ) : (
            visibleGuides.map((guide) => (
              <article key={guide.id} className="panel-surface p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-electric-500/30 bg-electric-500/10 px-2.5 py-0.5 text-[11px] font-medium text-electric-300">
                    {guide.category}
                  </span>
                  <LockKeyhole className="h-4 w-4 text-slate-500" />
                </div>
                <h3 className="font-display text-base font-semibold text-white">{guide.title}</h3>
                <p className="text-xs leading-relaxed text-slate-300">{guide.summary}</p>
                <ul className="space-y-1.5 pt-1">
                  {guide.actions.map((action, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-400" />
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="panel-surface border-red-500/30 p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-300 border border-red-500/35">
            <AlertOctagon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Already Clicked, Replied, or Sent Money?
            </h2>
            <p className="text-xs text-slate-300">
              Follow this interactive containment checklist immediately—speed matters most for
              stopping unauthorized account access or transfers.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {EMERGENCY_CHECKLIST.map((item) => {
            const done = Boolean(checkedSteps[item.step]);
            return (
              <button
                key={item.step}
                type="button"
                aria-pressed={done}
                onClick={() => toggleStep(item.step)}
                className={`w-full text-left flex items-start gap-3 rounded-xl border p-4 transition-all duration-200 active:scale-[0.995] ${
                  done
                    ? 'border-green-500/45 bg-green-500/10'
                    : 'border-abyss-700 bg-abyss-900/90 hover:border-electric-500/35'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs ${
                    done
                      ? 'border-green-400 bg-green-500/25 text-green-200'
                      : 'border-slate-600 bg-abyss-950 text-transparent'
                  }`}
                >
                  ✓
                </span>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">{item.step}</p>
                  <p className="text-xs leading-relaxed text-slate-300">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
