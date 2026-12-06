import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ImagePlus, MessageSquareWarning, ShieldCheck, Trash2, UploadCloud } from 'lucide-react';
import ScannerShell from '../components/ScannerShell';
import { useReports } from '../context/ReportContext';
import { SAMPLE_REPORTS, SCANNER_SAMPLES } from '../data/samples';
import { analyzeSubmission } from '../services/api';

const CHANNELS = ['SMS', 'WhatsApp', 'Telegram', 'Gmail / Email', 'Social DM', 'Other'];
const MAX_MESSAGE_CHARS = 5000;
const MAX_SCREENSHOT_BYTES = 4 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export default function MessageScannerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'screenshot' ? 'screenshot' : 'text';

  const [mode, setMode] = useState(initialMode);
  const [channel, setChannel] = useState('SMS');
  const [sender, setSender] = useState('');
  const [content, setContent] = useState('');
  const [screenshotContext, setScreenshotContext] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [matchedSampleId, setMatchedSampleId] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef(null);
  const { addReport, selectReport } = useReports();
  const navigate = useNavigate();

  useEffect(() => {
    const paramMode = searchParams.get('mode') === 'screenshot' ? 'screenshot' : 'text';
    setMode(paramMode);
  }, [searchParams]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setMatchedSampleId(null);
    if (nextMode === 'screenshot') {
      setSearchParams({ mode: 'screenshot' });
    } else {
      setSearchParams({});
    }
  };

  const handleLoadSample = (sample) => {
    setMode('text');
    setSearchParams({});
    setError('');
    setChannel(sample.fields.channel);
    setSender(sample.fields.sender);
    setContent(sample.fields.content);
    setMatchedSampleId(sample.reportId);
  };

  const handleReset = () => {
    setChannel('SMS');
    setSender('');
    setContent('');
    setScreenshotContext('');
    setScreenshot(null);
    setMatchedSampleId(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const processFile = (file) => {
    if (!file) return;
    const normalizedType = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
    if (!ALLOWED_IMAGE_TYPES.has(normalizedType)) {
      setError('Unsupported file type. Please upload a PNG, JPG, or WEBP screenshot.');
      return;
    }
    if (file.size > MAX_SCREENSHOT_BYTES) {
      setError('Screenshot exceeds the 4 MB maximum file size limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      if (!base64) {
        setError('Could not read the selected image file.');
        return;
      }
      setError('');
      setScreenshot({
        name: file.name,
        size: file.size,
        mimeType: normalizedType,
        previewUrl: dataUrl,
        imageBase64: base64,
      });
    };
    reader.onerror = () => {
      setError('Failed to read the selected screenshot file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (mode === 'screenshot') {
      if (!screenshot) {
        setError('Please select or drop a PNG, JPG, or WEBP notification screenshot first.');
        return;
      }
      setError('');
      setIsSubmitting(true);
      try {
        const report = await analyzeSubmission('screenshot', {
          imageBase64: screenshot.imageBase64,
          mimeType: screenshot.mimeType,
          channel,
          context: screenshotContext.trim(),
        });
        addReport(report);
        navigate('/report');
      } catch (err) {
        setError(err.message || 'Unable to analyze screenshot right now.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const trimmed = content.trim();
    if (trimmed.length < 10) {
      setError('Please paste at least 10 characters of the message you want to inspect.');
      return;
    }
    if (trimmed.length > MAX_MESSAGE_CHARS) {
      setError(`Message exceeds the ${MAX_MESSAGE_CHARS}-character safety limit.`);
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
      const report = await analyzeSubmission('message', {
        channel,
        sender: sender.trim(),
        content: trimmed,
      });
      addReport(report);
      navigate('/report');
    } catch (err) {
      setError(err.message || 'Unable to analyze message right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScannerShell
      title="Message & Notification Scanner"
      subtitle="Paste an SMS, WhatsApp, Telegram, or DM text—or upload a notification screenshot (PNG/JPG/WEBP)—to check for urgency traps, impersonation, and OTP or link lures."
      icon={MessageSquareWarning}
      badgeText="SMS, Chat & Screenshot Inspector"
      samples={SCANNER_SAMPLES.message}
      onLoadSample={handleLoadSample}
      onReset={handleReset}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitLabel={mode === 'screenshot' ? 'Analyze Screenshot' : 'Analyze Message'}
      error={error}
      aside={
        <div className="panel-surface p-5 space-y-4">
          <div className="flex items-center gap-2 text-white">
            <ShieldCheck className="h-4 w-4 text-electric-400" />
            <h2 className="font-display text-sm font-semibold">What This Scanner Checks</h2>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
            <li className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3">
              <strong className="text-white">Credential &amp; OTP Traps:</strong> Demands to reply
              with passcodes, PINs, or account recovery codes.
            </li>
            <li className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3">
              <strong className="text-white">Artificial Urgency:</strong> Countdowns such as
              &ldquo;within 2 hours&rdquo;, &ldquo;final warning&rdquo;, or account lock threats.
            </li>
            <li className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3">
              <strong className="text-white">Notification Screenshots:</strong> Extracts visible
              sender IDs, message text, and links in memory without saving your image to disk.
            </li>
          </ul>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Message input mode"
          className="grid grid-cols-2 gap-2 rounded-xl border border-abyss-700 bg-abyss-900 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'text'}
            onClick={() => switchMode('text')}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
              mode === 'text'
                ? 'bg-electric-500 text-white shadow-cyber'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Paste Message Text
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'screenshot'}
            onClick={() => switchMode('screenshot')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              mode === 'screenshot'
                ? 'bg-electric-500 text-white shadow-cyber'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>Notification Screenshot</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-300">Notification Channel</span>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="input-field"
            >
              {CHANNELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          {mode === 'text' ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-300">
                Sender Number or Handle (Optional)
              </span>
              <input
                type="text"
                value={sender}
                maxLength={120}
                onChange={(e) => {
                  setSender(e.target.value);
                  setMatchedSampleId(null);
                }}
                placeholder="e.g. +1-800-555-0199 or @support_help"
                className="input-field"
              />
            </label>
          ) : (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-300">
                Extra Context (Optional)
              </span>
              <input
                type="text"
                value={screenshotContext}
                maxLength={300}
                onChange={(e) => setScreenshotContext(e.target.value)}
                placeholder="e.g. Popped up on lock screen this morning"
                className="input-field"
              />
            </label>
          )}
        </div>

        {mode === 'text' ? (
          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Message Content</span>
              <span className="font-mono text-[11px] text-slate-400">
                {content.length} / {MAX_MESSAGE_CHARS}
              </span>
            </div>
            <textarea
              rows={6}
              value={content}
              maxLength={MAX_MESSAGE_CHARS}
              onChange={(e) => {
                setContent(e.target.value);
                setMatchedSampleId(null);
              }}
              placeholder="Paste the suspicious text message here (redact any personal account numbers or real OTPs first)..."
              className="input-field leading-relaxed"
            />
          </label>
        ) : (
          <div className="space-y-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                processFile(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-xl border-2 border-dashed p-5 text-center transition ${
                isDragging
                  ? 'border-electric-400 bg-electric-500/10'
                  : 'border-abyss-700 bg-abyss-900/90 hover:border-electric-500/45'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                id="screenshot-upload-input"
                onChange={(e) => processFile(e.target.files?.[0])}
              />

              {screenshot ? (
                <div className="space-y-3">
                  <img
                    src={screenshot.previewUrl}
                    alt="Uploaded notification screenshot preview"
                    className="mx-auto max-h-56 rounded-lg border border-abyss-700 object-contain"
                  />
                  <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300">
                    <span className="font-mono">{screenshot.name}</span>
                    <span className="text-slate-400">
                      ({Math.round(screenshot.size / 1024)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setScreenshot(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-200 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="screenshot-upload-input"
                  className="flex cursor-pointer flex-col items-center gap-2.5 py-3"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-electric-500/30 bg-electric-500/15 text-electric-300">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white">
                      Drop a notification screenshot or click to browse
                    </p>
                    <p className="text-xs text-slate-400">
                      PNG, JPG, or WEBP up to 4 MB • Processed in memory only
                    </p>
                  </div>
                </label>
              )}
            </div>

            <p className="text-[11px] leading-relaxed text-slate-400">
              <strong className="text-slate-200">Privacy Reminder:</strong> Crop or blur any
              visible OTPs, passwords, or personal banking numbers before uploading.
            </p>
          </div>
        )}
      </div>
    </ScannerShell>
  );
}
