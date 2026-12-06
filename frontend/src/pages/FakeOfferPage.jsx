import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, ShieldCheck } from 'lucide-react';
import ScannerShell from '../components/ScannerShell';
import { useReports } from '../context/ReportContext';
import { SAMPLE_REPORTS, SCANNER_SAMPLES } from '../data/samples';
import { analyzeSubmission } from '../services/api';

const PAYMENT_TYPES = [
  'Not specified',
  'Prepaid gift card or crypto wallet',
  'Wire transfer / instant bank transfer',
  'Standard credit card checkout on official site',
  'Cash on delivery / in-store register',
];

const MAX_OFFER_CHARS = 5000;

export default function FakeOfferPage() {
  const [brandClaimed, setBrandClaimed] = useState('');
  const [claimedOffer, setClaimedOffer] = useState('');
  const [paymentRequested, setPaymentRequested] = useState('Not specified');
  const [offerText, setOfferText] = useState('');
  const [matchedSampleId, setMatchedSampleId] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addReport, selectReport } = useReports();
  const navigate = useNavigate();

  const handleLoadSample = (sample) => {
    setError('');
    setBrandClaimed(sample.fields.brandClaimed);
    setClaimedOffer(sample.fields.claimedOffer);
    setPaymentRequested(sample.fields.paymentRequested);
    setOfferText(sample.fields.offerText);
    setMatchedSampleId(sample.reportId);
  };

  const handleReset = () => {
    setBrandClaimed('');
    setClaimedOffer('');
    setPaymentRequested('Not specified');
    setOfferText('');
    setMatchedSampleId(null);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = offerText.trim();
    if (trimmed.length < 15) {
      setError('Please paste at least 15 characters of the promotion or prize claim.');
      return;
    }
    if (trimmed.length > MAX_OFFER_CHARS) {
      setError(`Promotion text exceeds the ${MAX_OFFER_CHARS}-character limit.`);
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
      const report = await analyzeSubmission('offer', {
        brandClaimed: brandClaimed.trim(),
        claimedOffer: claimedOffer.trim(),
        paymentRequested,
        offerText: trimmed,
      });
      addReport(report);
      navigate('/report');
    } catch (err) {
      setError(err.message || 'Unable to analyze promotion right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScannerShell
      title="Fake Offer Detector"
      subtitle="Check giveaways, too-good-to-be-true discounts, job-equipment reimbursements, and prize alerts for advance-fee fraud and coercive payment methods."
      icon={Gift}
      badgeText="Promotion & Advance-Fee Detector"
      samples={SCANNER_SAMPLES.offer}
      onLoadSample={handleLoadSample}
      onReset={handleReset}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitLabel="Analyze Offer"
      error={error}
      aside={
        <div className="panel-surface p-5 space-y-4">
          <div className="flex items-center gap-2 text-white">
            <ShieldCheck className="h-4 w-4 text-electric-400" />
            <h2 className="font-display text-sm font-semibold">Common Promotion Red Flags</h2>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
            <li className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3">
              <strong className="text-white">Upfront &ldquo;Release&rdquo; Fees:</strong> Paying
              shipping, customs, or tax before receiving a supposed free prize.
            </li>
            <li className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3">
              <strong className="text-white">Non-Reversible Payments:</strong> Gift cards,
              cryptocurrency, or peer-to-peer transfers demanded for commercial deals.
            </li>
            <li className="rounded-xl border border-abyss-700 bg-abyss-900/90 p-3">
              <strong className="text-white">Scarcity Timers:</strong> Claiming only 5 spots
              remain or a 15-minute window to lock in an unsolicited reward.
            </li>
          </ul>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-300">
              Brand / Organization Claimed
            </span>
            <input
              type="text"
              maxLength={120}
              value={brandClaimed}
              onChange={(e) => {
                setBrandClaimed(e.target.value);
                setMatchedSampleId(null);
              }}
              placeholder="e.g. GlobalTech Rewards"
              className="input-field"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-300">Claimed Prize or Deal</span>
            <input
              type="text"
              maxLength={140}
              value={claimedOffer}
              onChange={(e) => {
                setClaimedOffer(e.target.value);
                setMatchedSampleId(null);
              }}
              placeholder="e.g. Free phone for $4.95 shipping"
              className="input-field"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">Payment Method Requested</span>
          <select
            value={paymentRequested}
            onChange={(e) => {
              setPaymentRequested(e.target.value);
              setMatchedSampleId(null);
            }}
            className="input-field"
          >
            {PAYMENT_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">Offer or Ad Text</span>
            <span className="font-mono text-[11px] text-slate-400">
              {offerText.length} / {MAX_OFFER_CHARS}
            </span>
          </div>
          <textarea
            rows={5}
            maxLength={MAX_OFFER_CHARS}
            value={offerText}
            onChange={(e) => {
              setOfferText(e.target.value);
              setMatchedSampleId(null);
            }}
            placeholder="Paste the giveaway, coupon, or promotional message here..."
            className="input-field leading-relaxed"
          />
        </label>
      </div>
    </ScannerShell>
  );
}
