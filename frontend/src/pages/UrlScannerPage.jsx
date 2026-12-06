import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EyeOff, Link2 } from 'lucide-react';
import ScannerShell from '../components/ScannerShell';
import { useReports } from '../context/ReportContext';
import { SAMPLE_REPORTS, SCANNER_SAMPLES } from '../data/samples';
import { analyzeSubmission } from '../services/api';

const MAX_URL_CHARS = 2048;

function parseUrlAnatomy(raw) {
  const value = raw.trim();
  if (!value) return null;
  try {
    const normalized = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    const parsed = new URL(normalized);
    return {
      protocol: parsed.protocol.replace(':', ''),
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      hasPunycode: parsed.hostname.includes('xn--'),
      isPlainHttp: /^http:\/\//i.test(value),
    };
  } catch {
    return null;
  }
}

export default function UrlScannerPage() {
  const [urlInput, setUrlInput] = useState('');
  const [context, setContext] = useState('');
  const [matchedSampleId, setMatchedSampleId] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addReport, selectReport } = useReports();
  const navigate = useNavigate();

  const anatomy = useMemo(() => parseUrlAnatomy(urlInput), [urlInput]);

  const handleLoadSample = (sample) => {
    setError('');
    setUrlInput(sample.fields.url);
    setContext(sample.fields.context);
    setMatchedSampleId(sample.reportId);
  };

  const handleReset = () => {
    setUrlInput('');
    setContext('');
    setMatchedSampleId(null);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setError('Please enter a URL to inspect statically.');
      return;
    }
    if (trimmed.length > MAX_URL_CHARS) {
      setError(`URL exceeds the ${MAX_URL_CHARS}-character safety limit.`);
      return;
    }
    if (!anatomy) {
      setError('That does not look like a valid web URL structure. Check for spaces or missing domain.');
      return;
    }

    const matched = SAMPLE_REPORTS.find((item) => item.id === matchedSampleId) || null;
    if (matched) {
      selectReport(matched.id);
      navigate('/report');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const report = await analyzeSubmission('url', {
        url: trimmed,
        context: context.trim(),
      });
      addReport(report);
      navigate('/report');
    } catch (err) {
      setError(err.message || 'Unable to analyze URL right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScannerShell
      title="URL Scanner"
      subtitle="Analyze links statically for subdomain spoofing, Punycode homoglyphs, misleading keywords, and unencrypted HTTP—without ever visiting the site."
      icon={Link2}
      badgeText="Static URL Inspector • Never Auto-Visited"
      samples={SCANNER_SAMPLES.url}
      onLoadSample={handleLoadSample}
      onReset={handleReset}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitLabel="Analyze URL"
      error={error}
      aside={
        <div className="space-y-4">
          <div className="panel-surface p-5 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <EyeOff className="h-4 w-4 text-electric-400" />
              <h2 className="font-display text-sm font-semibold">Live Static Anatomy Preview</h2>
            </div>

            {anatomy ? (
              <div className="space-y-2.5 text-xs">
                <div className="rounded-xl border border-abyss-700 bg-abyss-900 p-3 space-y-1.5 font-mono">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Scheme</span>
                    <span className={anatomy.isPlainHttp ? 'text-red-300' : 'text-green-300'}>
                      {anatomy.isPlainHttp ? 'http (unencrypted)' : anatomy.protocol}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400 shrink-0">Host</span>
                    <span className="break-all text-right text-electric-200">{anatomy.hostname}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400 shrink-0">Path</span>
                    <span className="break-all text-right text-slate-300">{anatomy.path || '/'}</span>
                  </div>
                </div>
                {anatomy.hasPunycode && (
                  <p className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-amber-200">
                    Punycode prefix (<code>xn--</code>) detected in hostname. Verify carefully for
                    lookalike characters.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-slate-400">
                Paste a URL on the left to preview its scheme, hostname, and path components
                locally before running an inspection.
              </p>
            )}
          </div>

          <div className="panel-surface p-4 text-xs leading-relaxed text-slate-300">
            <strong className="text-white">Important Limitation:</strong> Static inspection never
            fetches live web pages and never marks an unfamiliar domain as &ldquo;safe&rdquo;
            solely because no warning patterns matched.
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <label className="block space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">Suspicious URL</span>
            <span className="font-mono text-[11px] text-slate-400">
              {urlInput.length} / {MAX_URL_CHARS}
            </span>
          </div>
          <input
            type="text"
            value={urlInput}
            maxLength={MAX_URL_CHARS}
            onChange={(e) => {
              setUrlInput(e.target.value);
              setMatchedSampleId(null);
            }}
            placeholder="https://example-login-check.top/auth"
            className="input-field font-mono text-electric-200"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">
            Where Did You Receive This Link? (Optional Context)
          </span>
          <textarea
            rows={4}
            maxLength={1000}
            value={context}
            onChange={(e) => {
              setContext(e.target.value);
              setMatchedSampleId(null);
            }}
            placeholder="e.g. Received in an unexpected parcel delivery text or QR code poster..."
            className="input-field"
          />
        </label>
      </div>
    </ScannerShell>
  );
}
