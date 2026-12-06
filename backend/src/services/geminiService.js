import { createPartFromBase64, createPartFromText, GoogleGenAI } from '@google/genai';
import { config } from '../config/env.js';
import { buildPromptPayload, SCAM_RESPONSE_SCHEMA } from '../prompts/scamPrompts.js';

const VALID_LEVELS = new Set(['Low', 'Medium', 'High', 'Critical']);

export class ServiceError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function isGeminiConfigured() {
  const key = process.env.GEMINI_API_KEY || config.geminiApiKey || '';
  return Boolean(key && key !== 'your_gemini_api_key_here');
}

function normalizeLevel(value, fallback = 'Medium') {
  return VALID_LEVELS.has(value) ? value : fallback;
}

function normalizeStringArray(arr, fallback = []) {
  if (!Array.isArray(arr)) return fallback;
  return arr
    .filter((item) => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim());
}

export function normalizeAnalysisResult(raw, heuristics) {
  const scoreNum = Number.parseInt(raw?.riskScore, 10);
  const riskScore = Number.isFinite(scoreNum)
    ? Math.max(0, Math.min(100, scoreNum))
    : heuristics.suggestedScore;

  const riskLevel = normalizeLevel(raw?.riskLevel, heuristics.suggestedLevel);

  const warningSigns = Array.isArray(raw?.warningSigns)
    ? raw.warningSigns
        .filter((w) => w && typeof w.title === 'string' && typeof w.explanation === 'string')
        .map((w) => ({
          title: w.title.trim(),
          evidence: typeof w.evidence === 'string' ? w.evidence.trim() : '',
          explanation: w.explanation.trim(),
          severity: normalizeLevel(w.severity, riskLevel),
        }))
    : [];

  const guidance = raw?.actionableGuidance || {};

  return {
    riskLevel,
    riskScore,
    verdictLabel:
      typeof raw?.verdictLabel === 'string' && raw.verdictLabel.trim()
        ? raw.verdictLabel.trim()
        : `${riskLevel} Risk Indicators`,
    summary:
      typeof raw?.summary === 'string' && raw.summary.trim()
        ? raw.summary.trim()
        : 'Inspection completed using static indicators.',
    warningSigns,
    actionableGuidance: {
      doNow: normalizeStringArray(guidance.doNow),
      doNotDo: normalizeStringArray(guidance.doNotDo),
      howToVerify: normalizeStringArray(guidance.howToVerify),
    },
    uncertaintyNotes:
      typeof raw?.uncertaintyNotes === 'string' && raw.uncertaintyNotes.trim()
        ? raw.uncertaintyNotes.trim()
        : 'Assessment is based solely on the submitted text/structure. Absence of warnings never guarantees safety.',
  };
}

export async function analyzeWithGemini(
  type,
  inputData,
  heuristics,
  { clientOverride = null } = {}
) {
  let client = clientOverride;

  if (!client) {
    if (!isGeminiConfigured()) {
      throw new ServiceError(
        'Gemini AI is not configured on the backend. Set GEMINI_API_KEY in backend/.env to run live AI scans.',
        503,
        'AI_NOT_CONFIGURED'
      );
    }
    const apiKey = process.env.GEMINI_API_KEY || config.geminiApiKey;
    client = new GoogleGenAI({ apiKey });
  }

  const { systemInstruction, userPrompt } = buildPromptPayload(type, inputData, heuristics);
  const contents =
    type === 'screenshot' && inputData?.imageBase64
      ? [
          createPartFromBase64(inputData.imageBase64, inputData.mimeType),
          createPartFromText(userPrompt),
        ]
      : userPrompt;

  let response;
  try {
    response = await client.models.generateContent({
      model: process.env.GEMINI_MODEL || config.geminiModel,
      contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: SCAM_RESPONSE_SCHEMA,
        temperature: 0.2,
      },
    });
  } catch (err) {
    throw new ServiceError(
      `Gemini AI request failed: ${err?.message || 'Unexpected upstream error'}`,
      502,
      'AI_UPSTREAM_ERROR'
    );
  }

  const rawText = typeof response?.text === 'string' ? response.text : '';
  if (!rawText.trim()) {
    throw new ServiceError(
      'Gemini AI returned an empty response. Please try again.',
      502,
      'AI_EMPTY_RESPONSE'
    );
  }

  let parsed;
  try {
    const cleanedJson = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '');
    parsed = JSON.parse(cleanedJson);
  } catch {
    throw new ServiceError(
      'Gemini AI returned malformed JSON output.',
      502,
      'AI_INVALID_JSON'
    );
  }

  return normalizeAnalysisResult(parsed, heuristics);
}
