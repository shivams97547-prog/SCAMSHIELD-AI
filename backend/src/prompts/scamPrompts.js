import { Type } from '@google/genai';

export const SCAM_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    riskLevel: {
      type: Type.STRING,
      enum: ['Low', 'Medium', 'High', 'Critical'],
    },
    riskScore: {
      type: Type.INTEGER,
    },
    verdictLabel: {
      type: Type.STRING,
    },
    summary: {
      type: Type.STRING,
    },
    warningSigns: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          evidence: { type: Type.STRING },
          explanation: { type: Type.STRING },
          severity: {
            type: Type.STRING,
            enum: ['Low', 'Medium', 'High', 'Critical'],
          },
        },
        required: ['title', 'evidence', 'explanation', 'severity'],
      },
    },
    actionableGuidance: {
      type: Type.OBJECT,
      properties: {
        doNow: { type: Type.ARRAY, items: { type: Type.STRING } },
        doNotDo: { type: Type.ARRAY, items: { type: Type.STRING } },
        howToVerify: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['doNow', 'doNotDo', 'howToVerify'],
    },
    uncertaintyNotes: {
      type: Type.STRING,
    },
  },
  required: [
    'riskLevel',
    'riskScore',
    'verdictLabel',
    'summary',
    'warningSigns',
    'actionableGuidance',
    'uncertaintyNotes',
  ],
};

const BASE_SAFETY_RULES = `
You are SCAMSHIELD AI, a calm, accurate cybersecurity product analyst helping everyday users spot digital scams.
Strict rules:
1. Explain every warning sign in clear, plain English without jargon or panic.
2. riskScore MUST be an integer from 0 to 100 representing detected indicator strength—NEVER present it as a statistical probability of fraud.
3. Never claim a website, email, or message is "100% safe" or "guaranteed legitimate" solely because no warning signs were found.
4. Never claim you visited a URL, queried WHOIS, or checked external threat intelligence feeds; you only inspect the submitted text/URL structure and static heuristic signals provided.
5. Never ask the user for real OTPs, PINs, passwords, or banking credentials.
6. When evidence is limited or ambiguous, state that clearly in uncertaintyNotes.
7. Return valid JSON matching the required schema only.
`.trim();

const TYPE_INSTRUCTIONS = {
  message: `${BASE_SAFETY_RULES}
Focus on SMS, WhatsApp, Telegram, and DM threats: urgency countdowns, bank/courier/government impersonation, OTP/PIN/password harvesting, and embedded suspicious links.`,

  url: `${BASE_SAFETY_RULES}
Focus on static URL structure only (you cannot visit the site): subdomain spoofing (trusted brand placed before the real domain), Punycode (xn--), raw IP hosts, "@" authority tricks, URL shorteners, plain HTTP, and high-abuse TLDs.`,

  email: `${BASE_SAFETY_RULES}
Focus on email phishing and Business Email Compromise (BEC): display name vs. sender domain mismatches, Reply-To mismatches, raw SPF/DKIM/DMARC header failures (when rawHeaders are provided), urgency/secrecy ("do not call"), wire/invoice changes, and credential lures. If raw SPF/DKIM/DMARC headers are not present, state that clearly in uncertaintyNotes.`,

  offer: `${BASE_SAFETY_RULES}
Focus on fake giveaways, prize alerts, job-equipment reimbursements, and fraudulent promotions: unsolicited winnings, scarcity timers, upfront "shipping/release" fees, and irreversible payment methods (gift cards, crypto, wire transfers).`,

  screenshot: `${BASE_SAFETY_RULES}
Focus on mobile or desktop screenshots of SMS, WhatsApp, Gmail, or system notifications: inspect the visible sender ID/phone number/email, message wording, urgency or impersonation cues, OTP/PIN/password or payment requests, and any visible links. Never claim to visit links or read cropped/blurry details; state any image legibility or missing-context limits clearly in uncertaintyNotes.`,
};

export function buildPromptPayload(type, inputData, heuristics) {
  const systemInstruction = TYPE_INSTRUCTIONS[type] || TYPE_INSTRUCTIONS.message;

  const sanitizedInput =
    type === 'screenshot'
      ? {
          channel: inputData.channel,
          context: inputData.context,
          mimeType: inputData.mimeType,
          note: 'Screenshot image is attached as a multimodal part.',
        }
      : inputData;

  const userPrompt = JSON.stringify(
    {
      scannerType: type,
      submittedInput: sanitizedInput,
      staticHeuristics: heuristics,
      instructions:
        'Assess the submittedInput alongside staticHeuristics. Include concrete excerpts in warningSigns[].evidence and clear, practical steps in actionableGuidance.',
    },
    null,
    2
  );

  return { systemInstruction, userPrompt };
}
