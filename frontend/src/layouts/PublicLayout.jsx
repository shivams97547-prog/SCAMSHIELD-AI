import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, Shield, X } from 'lucide-react';
import Logo from '../components/Logo';

export default function PublicLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-cyber-grid">
      <header className="sticky top-0 z-40 border-b border-slate-700/40 bg-[#050B18]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" aria-label="SCAMSHIELD AI Home">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
            <a href="#threats" className="whitespace-nowrap transition hover:text-white">
              Threat Scanners
            </a>
            <a href="#transparency" className="whitespace-nowrap transition hover:text-white">
              Explainability
            </a>
            <a href="#security-model" className="whitespace-nowrap transition hover:text-white">
              Safety Model
            </a>
            <Link to="/safety-center" className="whitespace-nowrap transition hover:text-white">
              Safety Center
            </Link>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-abyss-700 bg-abyss-900 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-electric-500/50 hover:bg-abyss-850 hover:text-white"
            >
              Dashboard
            </Link>
            <Link
              to="/scan/message"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-electric-500 px-4 py-2 text-sm font-semibold text-white shadow-cyber-strong transition hover:bg-electric-600"
            >
              Launch Scanner
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-abyss-700 bg-abyss-900 text-slate-200 transition hover:border-electric-500/40 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-abyss-700/80 bg-abyss-900/95 px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2 text-sm font-medium text-slate-200">
              <a
                href="#threats"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 transition hover:bg-abyss-850 hover:text-white"
              >
                Threat Scanners
              </a>
              <a
                href="#transparency"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 transition hover:bg-abyss-850 hover:text-white"
              >
                Explainability
              </a>
              <a
                href="#security-model"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 transition hover:bg-abyss-850 hover:text-white"
              >
                Safety Model
              </a>
              <Link
                to="/safety-center"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 transition hover:bg-abyss-850 hover:text-white"
              >
                Safety Center
              </Link>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-abyss-700 bg-abyss-850 px-3 py-2.5 text-center text-xs font-semibold text-slate-200"
                >
                  Dashboard
                </Link>
                <Link
                  to="/scan/message"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-electric-500 px-3 py-2.5 text-center text-xs font-semibold text-white"
                >
                  Launch Scanner
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-700/40 bg-[#050B18]/75 backdrop-blur-md py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-slate-300">
            <Shield className="h-4 w-4 text-electric-500" />
            <span>
              <strong className="text-white">SCAMSHIELD AI</strong> — Plain-language scam detection &amp; user safety guidance.
            </span>
          </div>
          <p className="text-slate-400">
            Advisory tool only • Never visits suspicious links • Never asks for OTPs or passwords.
          </p>
        </div>
      </footer>
    </div>
  );
}
