import { extractHeuristics } from '../services/heuristicService.js';
import {
  analyzeWithGemini,
  isGeminiConfigured,
  ServiceError,
} from '../services/geminiService.js';

function buildHeuristicFallbackReport(item, heuristics) {
  const level = heuristics.suggestedLevel;
  const signals = heuristics.signals || [];

  return {
    riskLevel: level,
    riskScore: heuristics.suggestedScore,
    verdictLabel: `${level} Risk Indicators (Static Triage)`,
    summary:
      signals.length > 0
        ? `Static inbox triage flagged ${signals.length} warning pattern(s) in "${item.subject || 'this email'}". Review the warning signs before replying or clicking any links.`
        : `No common phishing keywords or sender mismatches were flagged by static triage for "${item.subject || 'this email'}". Always verify unexpected requests independently.`,
    warningSigns: signals.map((s) => ({
      title: s.title,
      evidence: s.evidence,
      explanation: s.explanation,
      severity: s.severity,
    })),
    actionableGuidance: {
      doNow:
        level === 'Low'
          ? ['Verify the sender address matches your expected contact before acting.']
          : ['Do not click links, download attachments, or reply with sensitive info.'],
      doNotDo: [
        'Never share OTPs, passwords, or banking details via email.',
        'Do not pay fees using gift cards, crypto, or unverified wire instructions.',
      ],
      howToVerify: [
        'Open the organization’s official app or website directly in a new browser tab.',
        'Confirm urgent payment or account requests using a known phone number.',
      ],
    },
    uncertaintyNotes:
      'Assessed via in-memory static heuristics only (no live AI call or SPF/DKIM server check). Absence of warnings never guarantees an email is safe.',
  };
}

export async function runEmailBatchTriage(items, analyzeFn = analyzeWithGemini) {
  const useLiveAi = analyzeFn !== analyzeWithGemini || isGeminiConfigured();

  const results = await Promise.all(
    items.map(async (item) => {
      const heuristics = extractHeuristics('email', item);
      let assessment;
      let analysisSource = 'static-heuristics';

      if (useLiveAi) {
        try {
          assessment = await analyzeFn('email', item, heuristics);
          analysisSource = 'gemini-ai';
        } catch {
          assessment = buildHeuristicFallbackReport(item, heuristics);
        }
      } else {
        assessment = buildHeuristicFallbackReport(item, heuristics);
      }

      return {
        id: item.id || `gmail-${Date.now()}`,
        category: 'email',
        channel: 'Gmail',
        title: item.subject ? `Gmail: ${item.subject}` : 'Gmail Inbox Alert',
        senderName: item.senderName || '',
        senderEmail: item.senderEmail || '',
        submittedPreview: `From: ${item.senderName || 'Unknown'} <${item.senderEmail || 'unknown'}> | Subject: ${item.subject || '(No subject)'}`,
        riskLevel: assessment.riskLevel,
        riskScore: assessment.riskScore,
        verdictLabel: assessment.verdictLabel,
        summary: assessment.summary,
        warningSigns: assessment.warningSigns,
        actionableGuidance: assessment.actionableGuidance,
        uncertaintyNotes: assessment.uncertaintyNotes,
        heuristicSignals: heuristics.signals,
        analyzedAt: new Date().toISOString(),
        analysisSource,
      };
    })
  );

  return results;
}

export function createGmailBatchHandler(validator, analyzeFn = analyzeWithGemini) {
  return async (req, res) => {
    const validation = validator(req.body);
    if (!validation.valid) {
      return res.status(validation.statusCode || 400).json({
        error: validation.error,
        code: 'VALIDATION_ERROR',
      });
    }

    try {
      const results = await runEmailBatchTriage(validation.data.items, analyzeFn);
      return res.json({
        count: results.length,
        results,
        analyzedAt: new Date().toISOString(),
      });
    } catch {
      return res.status(500).json({
        error: 'Unexpected server error while scanning Gmail batch.',
        code: 'INTERNAL_ERROR',
      });
    }
  };
}

function buildPreviewMetadata(type, data) {
  switch (type) {
    case 'message':
      return {
        channel: data.channel || 'SMS',
        title: `${data.channel || 'SMS'} Message Analysis`,
        submittedPreview: data.content,
      };
    case 'url':
      return {
        channel: 'URL',
        title: `Static URL Analysis: ${new URL(data.normalizedUrl).hostname}`,
        submittedPreview: data.url,
      };
    case 'email':
      return {
        channel: 'Email',
        title: data.subject ? `Email: ${data.subject}` : 'Email Threat Analysis',
        submittedPreview: `From: ${data.senderName || 'Unknown'} <${data.senderEmail || 'unknown'}> | Subject: ${data.subject || '(No subject)'}`,
      };
    case 'offer':
      return {
        channel: 'Promotion',
        title: data.brandClaimed
          ? `Offer Analysis: ${data.brandClaimed}`
          : 'Promotion & Offer Analysis',
        submittedPreview: data.offerText,
      };
    case 'screenshot':
      return {
        channel: data.channel || 'Screenshot',
        title: `${data.channel || 'Notification'} Screenshot Analysis`,
        submittedPreview:
          data.context ||
          `Uploaded ${data.mimeType} screenshot (${Math.round((data.byteLength || 0) / 1024)} KB, processed in memory only).`,
      };
    default:
      return {
        channel: 'General',
        title: 'Threat Analysis',
        submittedPreview: '',
      };
  }
}

export function createAnalyzeHandler(type, validator, analyzeFn = analyzeWithGemini) {
  return async (req, res) => {
    const validation = validator(req.body);
    if (!validation.valid) {
      return res.status(validation.statusCode || 400).json({
        error: validation.error,
        code: 'VALIDATION_ERROR',
      });
    }

    try {
      const heuristics = extractHeuristics(type, validation.data);
      const aiResult = await analyzeFn(type, validation.data, heuristics);
      const meta = buildPreviewMetadata(type, validation.data);

      return res.json({
        id: `scan-${Date.now()}`,
        category: type,
        channel: meta.channel,
        title: meta.title,
        submittedPreview: meta.submittedPreview,
        riskLevel: aiResult.riskLevel,
        riskScore: aiResult.riskScore,
        verdictLabel: aiResult.verdictLabel,
        summary: aiResult.summary,
        warningSigns: aiResult.warningSigns,
        actionableGuidance: aiResult.actionableGuidance,
        uncertaintyNotes: aiResult.uncertaintyNotes,
        heuristicSignals: heuristics.signals,
        analyzedAt: new Date().toISOString(),
        analysisSource: 'gemini-ai',
      });
    } catch (err) {
      if (err instanceof ServiceError) {
        return res.status(err.statusCode).json({
          error: err.message,
          code: err.code,
        });
      }
      return res.status(500).json({
        error: 'Unexpected server error while analyzing submission.',
        code: 'INTERNAL_ERROR',
      });
    }
  };
}
