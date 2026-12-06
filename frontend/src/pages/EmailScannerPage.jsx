import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileCode2,
  Inbox,
  KeyRound,
  Loader2,
  Mail,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import ScannerShell from '../components/ScannerShell';
import RiskBadge from '../components/RiskBadge';
import { useReports } from '../context/ReportContext';
import { DEMO_GMAIL_INBOX, SAMPLE_REPORTS, SCANNER_SAMPLES } from '../data/samples';
import {
  analyzeSubmission,
  fetchGmailStatus,
  scanGmailBatch,
  scanGmailRecent,
} from '../services/api';

const MAX_EMAIL_BODY = 10000;
const MAX_RAW_HEADERS = 12000;

export default function EmailScannerPage() {
  const [mode, setMode] = useState('standard');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [replyTo, setReplyTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [rawHeaders, setRawHeaders] = useState('');
  const [matchedSampleId, setMatchedSampleId] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [gmailStatus, setGmailStatus] = useState({
    reachable: false,
    configured: false,
    mode: 'demo-triage',
  });
  const [oauthToken, setOauthToken] = useState('');
  const [inboxResults, setInboxResults] = useState({});
  const [isBatchScanning, setIsBatchScanning] = useState(false);

  const { addReport, selectReport } = useReports();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    fetchGmailStatus().then((status) => {
      if (active) setGmailStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLoadSample = (sample) => {
    setMode('standard');
    setError('');
    setSenderName(sample.fields.senderName);
    setSenderEmail(sample.fields.senderEmail);
    setReplyTo('');
    setSubject(sample.fields.subject);
    setBody(sample.fields.body);
    setMatchedSampleId(sample.reportId);
  };

  const handleReset = () => {
    setSenderName('');
    setSenderEmail('');
    setReplyTo('');
    setSubject('');
    setBody('');
    setRawHeaders('');
    setMatchedSampleId(null);
    setError('');
  };

  const handleScanDemoInbox = async () => {
    setError('');
    setIsBatchScanning(true);
    try {
      const data = await scanGmailBatch(DEMO_GMAIL_INBOX);
      const mapped = {};
      for (const item of data.results || []) {
        mapped[item.id] = item;
      }
      setInboxResults(mapped);
    } catch (err) {
      setError(err.message || 'Unable to scan Gmail inbox alerts right now.');
    } finally {
      setIsBatchScanning(false);
    }
  };

  const handleScanLiveGmail = async () => {
    setError('');
    setIsBatchScanning(true);
    try {
      const data = await scanGmailRecent(oauthToken.trim());
      const mapped = {};
      for (const item of data.results || []) {
        mapped[item.id] = item;
      }
      setInboxResults(mapped);
    } catch (err) {
      setError(err.message || 'Unable to fetch recent Gmail messages.');
    } finally {
      setIsBatchScanning(false);
    }
  };

  const handleInspectInboxResult = (result) => {
    addReport(result);
    navigate('/report');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (mode === 'gmail') {
      await handleScanDemoInbox();
      return;
    }

    const trimmedBody = body.trim();
    const trimmedHeaders = rawHeaders.trim();

    if (mode === 'raw') {
      if (trimmedHeaders.length < 30 && trimmedBody.length < 15) {
        setError('Please paste at least 30 characters of raw Gmail headers/source or 15 characters of body.');
        return;
      }
    } else if (trimmedBody.length < 15) {
      setError('Please enter at least 15 characters of the email body.');
      return;
    }

    if (trimmedBody.length > MAX_EMAIL_BODY) {
      setError(`Email body exceeds the ${MAX_EMAIL_BODY}-character limit.`);
      return;
    }

    const matched =
      mode === 'standard' ? SAMPLE_REPORTS.find((item) => item.id === matchedSampleId) || null : null;
    if (matched) {
      selectReport(matched.id);
      navigate('/report');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const report = await analyzeSubmission('email', {
        senderName: senderName.trim(),
        senderEmail: senderEmail.trim(),
        replyTo: replyTo.trim(),
        subject: subject.trim(),
        body: trimmedBody,
        rawHeaders: mode === 'raw' ? trimmedHeaders : '',
      });
      addReport(report);
      navigate('/report');
    } catch (err) {
      setError(err.message || 'Unable to analyze email right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const scannedList = Object.values(inboxResults);

  return (
    <ScannerShell
      title="Email & Gmail Scanner"
      subtitle="Evaluate suspicious emails, paste raw Gmail headers ('Show original'), or triage inbox alerts for sender spoofing, Reply-To mismatches, and BEC lures."
      icon={Mail}
      badgeText="Email Spoofing, Raw Headers & Gmail Triage"
      samples={SCANNER_SAMPLES.email}
      onLoadSample={handleLoadSample}
      onReset={handleReset}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting || isBatchScanning}
      submitLabel={mode === 'gmail' ? 'Scan Inbox Alerts' : 'Analyze Email'}
      error={error}
      aside={
        <div className="space-y-4">
          <div className="panel-surface p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Gmail Connection Status
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  gmailStatus.configured
                    ? 'border-green-500/35 bg-green-500/15 text-green-300'
                    : 'border-electric-500/35 bg-electric-500/10 text-electric-200'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    gmailStatus.configured ? 'bg-green-400' : 'bg-electric-400'
                  }`}
                />
                {gmailStatus.configured ? 'Live Gmail OAuth Ready' : 'Demo / Manual Triage'}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {gmailStatus.configured
                ? 'Read-only Gmail OAuth is configured on the backend. You can still use Demo Inbox Triage or Raw Headers anytime.'
                : 'No OAuth setup required to test: use Gmail Alert Check (Demo Inbox) or paste raw Gmail "Show original" headers.'}
            </p>
          </div>

          <div className="panel-surface p-5 space-y-4">
            <div className="flex items-center gap-2 text-white">
              <ShieldAlert className="h-4 w-4 text-electric-400" />
              <h2 className="font-display text-sm font-semibold">Email Inspection Cues</h2>
            </div>
            <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
              <li className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3">
                <strong className="text-white">Display Name vs. Reply-To:</strong> Attackers often
                spoof a trusted display name while routing replies to an external webmail address.
              </li>
              <li className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3">
                <strong className="text-white">Raw Gmail Headers:</strong> Paste from Gmail&rsquo;s
                &ldquo;Show original&rdquo; menu to check SPF, DKIM, and DMARC failures.
              </li>
              <li className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3">
                <strong className="text-white">Zero Disk Storage:</strong> All inbox scans run
                in memory only and never store your emails on disk.
              </li>
            </ul>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* 3-Mode Switcher */}
        <div
          role="tablist"
          aria-label="Email scanner mode"
          className="grid grid-cols-1 gap-2 rounded-xl border border-abyss-700 bg-abyss-900 p-1 sm:grid-cols-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'standard'}
            onClick={() => {
              setMode('standard');
              setError('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              mode === 'standard'
                ? 'bg-electric-500 text-white shadow-cyber'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Standard Email</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'raw'}
            onClick={() => {
              setMode('raw');
              setError('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              mode === 'raw'
                ? 'bg-electric-500 text-white shadow-cyber'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5" />
            <span>Raw Gmail / Headers</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'gmail'}
            onClick={() => {
              setMode('gmail');
              setError('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              mode === 'gmail'
                ? 'bg-electric-500 text-white shadow-cyber'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            <span>Gmail Alert Check</span>
          </button>
        </div>

        {mode === 'gmail' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-abyss-700 bg-abyss-900/90 p-3.5">
              <div>
                <p className="text-xs font-semibold text-white">
                  Simulated Gmail Inbox Alert Feed (3 Messages)
                </p>
                <p className="text-[11px] text-slate-400">
                  Click &ldquo;Scan Inbox Alerts&rdquo; to triage all messages via{' '}
                  <code>/api/analyze/gmail-batch</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleScanDemoInbox}
                disabled={isBatchScanning}
                className="inline-flex items-center gap-1.5 rounded-lg bg-electric-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-electric-600 disabled:opacity-60"
              >
                {isBatchScanning ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Scanning Inbox...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Scan Inbox Alerts
                  </>
                )}
              </button>
            </div>

            <div className="space-y-2.5">
              {(scannedList.length > 0 ? scannedList : DEMO_GMAIL_INBOX).map((item) => {
                const result = inboxResults[item.id] || (item.riskLevel ? item : null);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <p className="truncate text-sm font-semibold text-white">
                          {item.subject || item.title}
                        </p>
                        <p className="truncate font-mono text-[11px] text-slate-400">
                          {item.senderName} &lt;{item.senderEmail}&gt;
                          {item.replyTo && item.replyTo !== item.senderEmail
                            ? ` • Reply-To: ${item.replyTo}`
                            : ''}
                        </p>
                      </div>
                      {result ? (
                        <RiskBadge level={result.riskLevel} size="sm" />
                      ) : (
                        <span className="rounded-full border border-abyss-700 bg-abyss-950 px-2.5 py-0.5 text-[11px] text-slate-400">
                          Unscanned
                        </span>
                      )}
                    </div>

                    <p className="line-clamp-2 text-xs text-slate-300">
                      {result ? result.summary : item.body}
                    </p>

                    {result && (
                      <div className="flex items-center justify-between border-t border-abyss-700/80 pt-2 text-[11px]">
                        <span className="font-mono text-slate-400">
                          Indicator Score: {result.riskScore}/100 ({result.analysisSource})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleInspectInboxResult(result)}
                          className="font-semibold text-electric-300 hover:text-electric-200"
                        >
                          Inspect Full Report →
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Optional Live Gmail OAuth Token */}
            <div className="rounded-xl border border-abyss-700 bg-abyss-900/75 p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <KeyRound className="h-3.5 w-3.5 text-electric-400" />
                <span>Optional: Live Gmail API (gmail.readonly Token)</span>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="password"
                  value={oauthToken}
                  onChange={(e) => setOauthToken(e.target.value)}
                  placeholder="Paste temporary gmail.readonly OAuth access token (optional)"
                  className="input-field flex-1 text-xs"
                />
                <button
                  type="button"
                  onClick={handleScanLiveGmail}
                  disabled={isBatchScanning}
                  className="whitespace-nowrap rounded-xl border border-abyss-700 bg-abyss-850 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-electric-500/50 hover:text-white disabled:opacity-60"
                >
                  Scan Live Gmail
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Sender Display Name</span>
                <input
                  type="text"
                  maxLength={140}
                  value={senderName}
                  onChange={(e) => {
                    setSenderName(e.target.value);
                    setMatchedSampleId(null);
                  }}
                  placeholder="e.g. Billing Support Desk"
                  className="input-field"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Sender Email Address</span>
                <input
                  type="text"
                  maxLength={200}
                  value={senderEmail}
                  onChange={(e) => {
                    setSenderEmail(e.target.value);
                    setMatchedSampleId(null);
                  }}
                  placeholder="e.g. alerts@mail-notify-corp.com"
                  className="input-field font-mono text-electric-200"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">
                  Reply-To Address (Optional)
                </span>
                <input
                  type="text"
                  maxLength={200}
                  value={replyTo}
                  onChange={(e) => {
                    setReplyTo(e.target.value);
                    setMatchedSampleId(null);
                  }}
                  placeholder="e.g. external-desk@gmail.com"
                  className="input-field font-mono text-electric-200"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Email Subject</span>
                <input
                  type="text"
                  maxLength={250}
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    setMatchedSampleId(null);
                  }}
                  placeholder="e.g. OVERDUE: Immediate Wire Settlement"
                  className="input-field"
                />
              </label>
            </div>

            {mode === 'raw' && (
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">
                    Raw Gmail Headers / &ldquo;Show Original&rdquo; Source
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {rawHeaders.length} / {MAX_RAW_HEADERS}
                  </span>
                </div>
                <textarea
                  rows={5}
                  maxLength={MAX_RAW_HEADERS}
                  value={rawHeaders}
                  onChange={(e) => setRawHeaders(e.target.value)}
                  placeholder="Paste Authentication-Results (spf=fail, dkim=fail), Return-Path, From, Reply-To, or full raw Gmail source..."
                  className="input-field font-mono text-xs leading-relaxed"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">
                  Email Body {mode === 'raw' ? '(Optional if included above)' : ''}
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {body.length} / {MAX_EMAIL_BODY}
                </span>
              </div>
              <textarea
                rows={mode === 'raw' ? 4 : 6}
                maxLength={MAX_EMAIL_BODY}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  setMatchedSampleId(null);
                }}
                placeholder="Paste the email text here without sensitive attachments or passwords..."
                className="input-field leading-relaxed"
              />
            </label>
          </>
        )}
      </div>
    </ScannerShell>
  );
}
