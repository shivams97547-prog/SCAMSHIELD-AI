import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  validateEmailPayload,
  validateGmailBatchPayload,
  validateMessagePayload,
  validateOfferPayload,
  validateScreenshotPayload,
  validateUrlPayload,
} from '../validators/scanValidator.js';
import { analyzeUrlLexical, extractHeuristics } from '../services/heuristicService.js';
import { analyzeWithGemini, ServiceError } from '../services/geminiService.js';
import { createApp } from '../app.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${port}`,
      });
    });
  });
}

test('scanValidator rejects empty, whitespace-only, and unsafe non-web URLs', () => {
  const emptyMsg = validateMessagePayload({ content: '   ' });
  assert.equal(emptyMsg.valid, false);
  assert.equal(emptyMsg.statusCode, 400);

  const shortEmail = validateEmailPayload({ subject: 'a', body: 'too short' });
  assert.equal(shortEmail.valid, false);

  const jsUrl = validateUrlPayload({ url: 'javascript:alert(1)' });
  assert.equal(jsUrl.valid, false);

  const spacedUrl = validateUrlPayload({ url: 'https://example.com/bad path' });
  assert.equal(spacedUrl.valid, false);

  const emptyOffer = validateOfferPayload({ offerText: '' });
  assert.equal(emptyOffer.valid, false);
});

test('URL static inspection never performs outbound network fetches', () => {
  const originalFetch = globalThis.fetch;
  let fetchCalled = false;
  globalThis.fetch = () => {
    fetchCalled = true;
    throw new Error('Outbound fetch must never be called during URL inspection');
  };

  try {
    const validation = validateUrlPayload({
      url: 'https://paypal.com.security-session-update.xn--p1ai-check.example/signin?token=9941',
    });
    assert.equal(validation.valid, true);

    const lexical = analyzeUrlLexical(validation.data.url);
    assert.equal(lexical.valid, true);
    assert.ok(lexical.signals.some((s) => s.code === 'BRAND_IN_SUBDOMAIN'));
    assert.ok(lexical.signals.some((s) => s.code === 'PUNYCODE_HOMOGLYPH_RISK'));
    assert.equal(fetchCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('extractHeuristics flags scam patterns and stays low on benign samples', () => {
  const scamSms = extractHeuristics('message', {
    content:
      'ALERT: Your account is suspended. Verify within 2 hours at http://cresttrust-verify-now.top/auth and reply with your 6-digit OTP.',
  });
  assert.ok(['High', 'Critical'].includes(scamSms.suggestedLevel));
  assert.ok(scamSms.signals.some((s) => s.code === 'OTP_OR_CREDENTIAL_ASK'));
  assert.ok(scamSms.signals.some((s) => s.code === 'HIGH_ABUSE_TLD'));

  const benignSms = extractHeuristics('message', {
    content:
      'Reminder: You have a dental checkup tomorrow at 10:30 AM with Northside Dental Clinic. Reply C to confirm.',
  });
  assert.equal(benignSms.suggestedLevel, 'Low');
  assert.equal(benignSms.signals.length, 0);

  const fakeOffer = extractHeuristics('offer', {
    paymentRequested: 'Prepaid gift card or crypto wallet',
    offerText:
      'CONGRATULATIONS! You are 1 of 5 winners! Pay $4.95 shipping fee via gift card within 15 minutes.',
  });
  assert.equal(fakeOffer.suggestedLevel, 'Critical');
  assert.ok(fakeOffer.signals.some((s) => s.code === 'IRREVERSIBLE_PAYMENT'));
});

test('analyzeWithGemini throws 503 AI_NOT_CONFIGURED when GEMINI_API_KEY is missing', async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    await assert.rejects(
      () =>
        analyzeWithGemini(
          'message',
          { channel: 'SMS', content: 'Test suspicious message text here' },
          { signals: [], suggestedScore: 0, suggestedLevel: 'Low' }
        ),
      (err) => err instanceof ServiceError && err.statusCode === 503 && err.code === 'AI_NOT_CONFIGURED'
    );
  } finally {
    if (previousKey !== undefined) process.env.GEMINI_API_KEY = previousKey;
  }
});

test('analyzeWithGemini parses and normalizes structured JSON from mocked Gemini client', async () => {
  const mockClient = {
    models: {
      async generateContent() {
        return {
          text: JSON.stringify({
            riskLevel: 'Critical',
            riskScore: 108,
            verdictLabel: 'Critical Phishing & OTP Theft Attempt',
            summary: 'This message impersonates a bank and asks for an OTP.',
            warningSigns: [
              {
                title: 'OTP Request',
                evidence: 'reply with your 6-digit OTP',
                explanation: 'Banks never ask for one-time passcodes.',
                severity: 'Critical',
              },
            ],
            actionableGuidance: {
              doNow: ['Delete the message and check your banking app directly.'],
              doNotDo: ['Do not reply with any passcode or click the link.'],
              howToVerify: ['Call the number on the back of your bank card.'],
            },
            uncertaintyNotes: 'Sender identity cannot be verified from SMS text alone.',
          }),
        };
      },
    },
  };

  const result = await analyzeWithGemini(
    'message',
    { channel: 'SMS', content: 'Verify within 2 hours and reply with your 6-digit OTP.' },
    { signals: [], suggestedScore: 40, suggestedLevel: 'Medium' },
    { clientOverride: mockClient }
  );

  assert.equal(result.riskLevel, 'Critical');
  assert.equal(result.riskScore, 100);
  assert.equal(result.warningSigns.length, 1);
  assert.equal(result.actionableGuidance.doNow.length, 1);
});

test('Express routes /api/health and /api/analyze/* handle valid and invalid requests', async () => {
  const mockAnalyze = async (_type, _data, heuristics) => ({
    riskLevel: heuristics.suggestedLevel,
    riskScore: heuristics.suggestedScore,
    verdictLabel: `${heuristics.suggestedLevel} Risk Assessment`,
    summary: 'Mocked analysis summary.',
    warningSigns: heuristics.signals.map((s) => ({
      title: s.title,
      evidence: s.evidence,
      explanation: s.explanation,
      severity: s.severity,
    })),
    actionableGuidance: {
      doNow: ['Verify through an official channel.'],
      doNotDo: ['Do not share OTPs or passwords.'],
      howToVerify: ['Check the official website directly.'],
    },
    uncertaintyNotes: 'Assessed from submitted input only.',
  });

  const app = createApp({ analyzeFn: mockAnalyze });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.phase, 2);

    const invalidRes = await fetch(`${baseUrl}/api/analyze/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'short' }),
    });
    assert.equal(invalidRes.status, 400);

    const validEmailRes = await fetch(`${baseUrl}/api/analyze/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        senderName: 'CFO Billing Desk',
        senderEmail: 'urgent@mail-notify-corp.com',
        subject: 'OVERDUE Wire',
        body: 'Please process wire transfer immediately. Do not call the office, reply only here.',
      }),
    });
    assert.equal(validEmailRes.status, 200);
    const emailJson = await validEmailRes.json();
    assert.equal(emailJson.category, 'email');
    assert.equal(emailJson.analysisSource, 'gemini-ai');
    assert.ok(emailJson.riskScore > 0);
    assert.ok(Array.isArray(emailJson.warningSigns));
    assert.ok(Array.isArray(emailJson.actionableGuidance.doNow));
  } finally {
    server.close();
  }
});

test('validateScreenshotPayload enforces PNG/JPG/WEBP magic bytes and 4MB limit', () => {
  const validPngHeader = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]).toString('base64');

  const valid = validateScreenshotPayload({
    imageBase64: validPngHeader,
    mimeType: 'image/png',
    channel: 'WhatsApp',
    context: 'Suspicious delivery alert',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.data.mimeType, 'image/png');

  const badMime = validateScreenshotPayload({
    imageBase64: validPngHeader,
    mimeType: 'image/svg+xml',
  });
  assert.equal(badMime.valid, false);
  assert.equal(badMime.statusCode, 400);

  const spoofedSignature = validateScreenshotPayload({
    imageBase64: Buffer.from('not-actually-a-png-file').toString('base64'),
    mimeType: 'image/png',
  });
  assert.equal(spoofedSignature.valid, false);
  assert.equal(spoofedSignature.statusCode, 400);

  const oversized = validateScreenshotPayload({
    imageBase64: Buffer.alloc(4 * 1024 * 1024 + 10, 0x89).toString('base64'),
    mimeType: 'image/png',
  });
  assert.equal(oversized.valid, false);
});

test('POST /api/analyze/screenshot and multimodal Gemini flow return structured report', async () => {
  const validPngBase64 = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]).toString('base64');

  let receivedMultimodalParts = null;
  const mockClient = {
    models: {
      async generateContent(req) {
        receivedMultimodalParts = req.contents;
        return {
          text: JSON.stringify({
            riskLevel: 'High',
            riskScore: 84,
            verdictLabel: 'High-Risk SMS Notification',
            summary: 'Screenshot shows an urgent bank lock lure with a suspicious link.',
            warningSigns: [
              {
                title: 'Urgent Account Lock Claim',
                evidence: 'Verify immediately',
                explanation: 'Creates panic to rush you into tapping a link.',
                severity: 'High',
              },
            ],
            actionableGuidance: {
              doNow: ['Open your banking app directly.'],
              doNotDo: ['Do not tap the notification link.'],
              howToVerify: ['Check your account notifications inside the official app.'],
            },
            uncertaintyNotes: 'Image resolution limits full URL path inspection.',
          }),
        };
      },
    },
  };

  const app = createApp({
    analyzeFn: (type, data, heuristics) =>
      analyzeWithGemini(type, data, heuristics, { clientOverride: mockClient }),
  });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const res = await fetch(`${baseUrl}/api/analyze/screenshot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: validPngBase64,
        mimeType: 'image/png',
        channel: 'SMS',
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.category, 'screenshot');
    assert.equal(json.riskLevel, 'High');
    assert.equal(json.riskScore, 84);
    assert.ok(Array.isArray(receivedMultimodalParts));
    assert.equal(receivedMultimodalParts.length, 2);
    assert.equal(receivedMultimodalParts[0].inlineData.mimeType, 'image/png');
  } finally {
    server.close();
  }
});

test('Email heuristics detect Reply-To mismatch and SPF/DKIM failures in raw headers', () => {
  const emailCheck = validateEmailPayload({
    senderName: 'Support',
    senderEmail: 'help@mybank.com',
    replyTo: 'collect@gmail.com',
    rawHeaders: 'Authentication-Results: mx.google.com; spf=fail smtp.mailfrom=evil.top',
    body: '',
  });
  assert.equal(emailCheck.valid, true);

  const heuristics = extractHeuristics('email', emailCheck.data);
  assert.ok(heuristics.signals.some((s) => s.code === 'REPLY_TO_MISMATCH'));
  assert.ok(heuristics.signals.some((s) => s.code === 'EMAIL_AUTH_FAILURE'));
});

test('POST /api/analyze/gmail-batch triages up to 5 emails in memory', async () => {
  const tooMany = validateGmailBatchPayload({
    items: Array.from({ length: 6 }, (_, i) => ({
      id: `m-${i}`,
      body: 'Valid email body text exceeding 15 chars.',
    })),
  });
  assert.equal(tooMany.valid, false);

  const previousKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  const app = createApp();
  const { server, baseUrl } = await startTestServer(app);

  try {
    const res = await fetch(`${baseUrl}/api/analyze/gmail-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [
          {
            id: 'kyc-1',
            senderName: 'Bank KYC',
            senderEmail: 'alert@verify-now.top',
            replyTo: 'attacker@gmail.com',
            subject: 'Verify within 2 hours',
            body: 'Urgent! Verify your account immediately and reply with your 6-digit OTP.',
          },
          {
            id: 'order-2',
            senderName: 'Bookshop',
            senderEmail: 'orders@bookshop.org',
            subject: 'Order shipped',
            body: 'Thank you for your order. Your book will arrive in 2 business days.',
          },
        ],
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.count, 2);
    assert.equal(json.results[0].analysisSource, 'static-heuristics');
    assert.ok(['High', 'Critical'].includes(json.results[0].riskLevel));
    assert.equal(json.results[1].riskLevel, 'Low');
  } finally {
    server.close();
    if (previousKey !== undefined) process.env.GEMINI_API_KEY = previousKey;
  }
});

test('GET /api/gmail/status and POST /api/gmail/scan-recent handle missing token and mocked Gmail API', async () => {
  const previousGmailToken = process.env.GMAIL_OAUTH_ACCESS_TOKEN;
  delete process.env.GMAIL_OAUTH_ACCESS_TOKEN;

  const mockGmailFetch = async (url) => {
    if (url.includes('messages?maxResults=5')) {
      return {
        ok: true,
        status: 200,
        async json() {
          return { messages: [{ id: 'msg1' }] };
        },
      };
    }
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          id: 'msg1',
          snippet: 'Urgent! Reply with your 6-digit OTP within 2 hours.',
          payload: {
            headers: [
              { name: 'From', value: '"Bank Alert" <alert@verify-now.top>' },
              { name: 'Reply-To', value: 'scammer@gmail.com' },
              { name: 'Subject', value: 'Account Suspended' },
            ],
          },
        };
      },
    };
  };

  const app = createApp({ gmailFetchImpl: mockGmailFetch });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const statusRes = await fetch(`${baseUrl}/api/gmail/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = await statusRes.json();
    assert.equal(statusJson.configured, false);
    assert.equal(statusJson.mode, 'demo-triage');

    const unconfiguredRes = await fetch(`${baseUrl}/api/gmail/scan-recent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(unconfiguredRes.status, 503);
    const unconfiguredJson = await unconfiguredRes.json();
    assert.equal(unconfiguredJson.code, 'GMAIL_OAUTH_NOT_CONFIGURED');

    const liveRes = await fetch(`${baseUrl}/api/gmail/scan-recent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-readonly-token',
      },
      body: JSON.stringify({}),
    });
    assert.equal(liveRes.status, 200);
    const liveJson = await liveRes.json();
    assert.equal(liveJson.source, 'gmail-api');
    assert.equal(liveJson.count, 1);
    assert.ok(['High', 'Critical'].includes(liveJson.results[0].riskLevel));
  } finally {
    server.close();
    if (previousGmailToken !== undefined) {
      process.env.GMAIL_OAUTH_ACCESS_TOKEN = previousGmailToken;
    }
  }
});
