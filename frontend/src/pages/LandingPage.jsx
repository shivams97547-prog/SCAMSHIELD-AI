import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  FileSearch,
  Gift,
  KeyRound,
  Link2,
  Mail,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import RiskBadge from '../components/RiskBadge';
import HoloShield3D from '../components/HoloShield3D';

const SCANNER_TILES = [
  {
    to: '/scan/message',
    icon: MessageSquareWarning,
    title: 'Message Scanner',
    description:
      'Analyze SMS, WhatsApp, Telegram, or DM texts for urgent traps, impersonation, and OTP theft.',
    tag: 'SMS & Chat',
  },
  {
    to: '/scan/url',
    icon: Link2,
    title: 'URL Scanner',
    description:
      'Inspect suspicious web links statically for subdomain spoofing, typosquatting, and deceptive paths.',
    tag: 'Never Auto-Visited',
  },
  {
    to: '/scan/email',
    icon: Mail,
    title: 'Email Scanner',
    description:
      'Compare sender display names against actual domains and uncover BEC or invoice fraud.',
    tag: 'Header & Body',
  },
  {
    to: '/scan/offer',
    icon: Gift,
    title: 'Fake Offer Detector',
    description:
      'Evaluate giveaways, discounts, and prize alerts for advance-fee scams and gift-card demands.',
    tag: 'Promo Fraud',
  },
];

const SECURITY_PILLARS = [
  {
    icon: EyeOff,
    title: 'Never Auto-Visits Suspicious Links',
    detail:
      'Submitted URLs are inspected strictly as static strings. Neither your browser nor our server opens them.',
  },
  {
    icon: KeyRound,
    title: 'Zero Credential Collection',
    detail:
      'We never ask for real OTPs, passwords, PINs, or banking details—and warn you whenever content does.',
  },
  {
    icon: ShieldAlert,
    title: 'Honest Uncertainty Reporting',
    detail:
      'Absence of detected warning signs never triggers a "guaranteed safe" claim. Missing context is always flagged.',
  },
  {
    icon: Sparkles,
    title: 'Backend-Only AI Integration',
    detail:
      'Gemini API keys stay strictly on the Express backend with input validation and rate limiting.',
  },
];

export default function LandingPage() {
  return (
    <PublicLayout>
      <section className="relative overflow-x-clip border-b border-abyss-700/60 py-14 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_65%_at_72%_48%,rgba(59,130,246,0.14),transparent_72%)]"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="fade-up-in space-y-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-electric-500/35 bg-electric-500/10 px-3.5 py-1.5 text-xs font-medium text-electric-200">
              <ShieldCheck className="h-4 w-4 text-electric-400" />
              <span>AI-Powered Digital Scam Detection &amp; Threat Explainability</span>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              Spot Digital Scams{' '}
              <span className="bg-gradient-to-r from-electric-200 via-electric-400 to-electric-500 bg-clip-text text-transparent">
                Before You Click, Reply, or Pay.
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-200/90 sm:text-lg">
              SCAMSHIELD AI inspects suspicious messages, URLs, emails, fake promotions, and
              social engineering attempts—highlighting the exact red flags, explaining why they
              are risky in plain English, and giving you safe next steps.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/scan/message"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-electric-500 px-6 py-3 text-sm font-semibold text-white shadow-cyber-strong transition-all duration-200 hover:-translate-y-0.5 hover:bg-electric-600 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-400"
              >
                Start Free Inspection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-abyss-700 bg-abyss-900 px-5 py-3 text-sm font-semibold text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-500/50 hover:bg-abyss-850 hover:text-white active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-400"
              >
                Open Command Dashboard
              </Link>
              <Link
                to="/report"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-electric-300 transition hover:text-electric-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-400"
              >
                <FileSearch className="h-4 w-4" />
                View Sample Report
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-electric-400 shrink-0" />
                <span>4 Risk Tiers (Low–Critical)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-electric-400 shrink-0" />
                <span>Static URL Safety Check</span>
              </div>
              <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                <CheckCircle2 className="h-4 w-4 text-electric-400 shrink-0" />
                <span>Actionable Recovery Steps</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center gap-2">
            <HoloShield3D variant="hero" />
            <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
              Static &amp; Linguistic Threat Defense
            </p>
          </div>
        </div>
      </section>

      <section id="threats" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-electric-400">
              Detection Surface
            </p>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Purpose-Built Scanners for Every Digital Channel
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Choose the scanner tailored to what you received—each module looks for
              channel-specific deception patterns and social engineering pressure.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SCANNER_TILES.map(({ to, icon: Icon, title, description, tag }) => (
              <Link
                key={to}
                to={to}
                className="group panel-surface flex flex-col justify-between p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-500/50 hover:bg-abyss-800/90 hover:shadow-cyber active:scale-[0.99]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-500/15 text-electric-300 border border-electric-500/30">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-abyss-700 bg-abyss-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                      {tag}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-semibold text-white group-hover:text-electric-200">
                      {title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-300">{description}</p>
                  </div>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-electric-300">
                  <span>Open Scanner</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="transparency" className="border-y border-abyss-700/80 bg-abyss-900/75 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-400">
                Transparent Risk Scoring
              </p>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Clear Explanations, Never Black-Box Panic
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Every report pairs a severity tier (<strong className="text-white">Low</strong>,{' '}
                <strong className="text-white">Medium</strong>,{' '}
                <strong className="text-white">High</strong>, or{' '}
                <strong className="text-white">Critical</strong>) with plain-language reasoning.
                When evidence is incomplete, SCAMSHIELD AI tells you directly instead of guessing.
              </p>
              <div className="pt-2">
                <Link
                  to="/safety-center"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-electric-300 hover:text-electric-200"
                >
                  Explore the Safety Center &amp; Emergency Checklist
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="panel-elevated relative overflow-hidden p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-abyss-700 pb-3.5">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-electric-300">
                      Sample Report Preview
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Bank Suspension SMS Inspection
                    </p>
                  </div>
                  <RiskBadge level="Critical" />
                </div>

                <div className="rounded-xl border border-abyss-700 bg-abyss-900 p-3.5 font-mono text-xs leading-relaxed text-slate-300">
                  &ldquo;Your account is suspended. Verify within{' '}
                  <span className="rounded bg-amber-500/20 px-1 text-amber-300">2 hours</span>{' '}
                  at{' '}
                  <span className="rounded bg-red-500/20 px-1 text-red-300">
                    http://cresttrust-verify-now.top
                  </span>{' '}
                  and reply with your{' '}
                  <span className="rounded bg-red-500/20 px-1 text-red-300">6-digit OTP</span>
                  .&rdquo;
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <div>
                    <p className="font-semibold text-red-200">
                      OTP Harvesting + Lookalike .top Domain
                    </p>
                    <p className="mt-0.5 text-slate-300">
                      Banks never request one-time passcodes via text or verify accounts over
                      unencrypted third-party domains.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-abyss-700 pt-3 text-[11px] text-slate-400">
                  <span>Indicator Score: 94 / 100 (Not fraud probability)</span>
                  <Link
                    to="/report"
                    className="font-semibold text-electric-300 hover:text-electric-200"
                  >
                    Inspect Full Report →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { level: 'Low', note: 'Few or no common scam triggers detected; still verify source.' },
              { level: 'Medium', note: 'Ambiguous wording or unverified sender—confirm independently.' },
              { level: 'High', note: 'Strong impersonation, urgency, or deceptive domain indicators.' },
              { level: 'Critical', note: 'Direct OTP/password harvesting or irreversible payment demand.' },
            ].map((tier) => (
              <div key={tier.level} className="panel-surface p-4 space-y-2">
                <RiskBadge level={tier.level} size="sm" />
                <p className="text-xs leading-relaxed text-slate-300">{tier.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="security-model" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-electric-400">
              Security-First Architecture
            </p>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Designed to Protect Users Without Adding New Risks
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {SECURITY_PILLARS.map(({ icon: Icon, title, detail }) => (
              <div key={title} className="panel-surface p-5 flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-500/12 border border-electric-500/30 text-electric-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-semibold text-white">{title}</h3>
                  <p className="text-xs leading-relaxed text-slate-300">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
