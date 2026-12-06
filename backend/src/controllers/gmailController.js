import { analyzeWithGemini } from '../services/geminiService.js';
import { runEmailBatchTriage } from './analyzeController.js';

const GMAIL_SCOPES = ['https://www.googleapis.com/auth/gmail.readonly'];

function getConfiguredOAuthToken(req) {
  const authHeader = req.headers?.authorization || '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  if (typeof req.body?.accessToken === 'string' && req.body.accessToken.trim()) {
    return req.body.accessToken.trim();
  }
  if (process.env.GMAIL_OAUTH_ACCESS_TOKEN && process.env.GMAIL_OAUTH_ACCESS_TOKEN.trim()) {
    return process.env.GMAIL_OAUTH_ACCESS_TOKEN.trim();
  }
  return '';
}

function parseFromHeader(fromRaw = '') {
  const match = fromRaw.match(/^(.*?)\s*<([^>]+)>$/);
  if (match) {
    return {
      senderName: match[1].replace(/^"|"$/g, '').trim(),
      senderEmail: match[2].trim(),
    };
  }
  return {
    senderName: '',
    senderEmail: fromRaw.trim(),
  };
}

export function getGmailStatus(_req, res) {
  const hasEnvToken = Boolean(process.env.GMAIL_OAUTH_ACCESS_TOKEN?.trim());
  const hasClientCreds = Boolean(
    process.env.GMAIL_CLIENT_ID?.trim() && process.env.GMAIL_CLIENT_SECRET?.trim()
  );
  const configured = hasEnvToken || hasClientCreds;

  return res.json({
    configured,
    mode: configured ? 'oauth-ready' : 'demo-triage',
    scopes: GMAIL_SCOPES,
    message: configured
      ? 'Gmail read-only OAuth credentials detected on backend.'
      : 'Gmail OAuth is not configured; using Demo Inbox Triage and Manual Raw Gmail modes.',
  });
}

export function createScanRecentGmailHandler({
  fetchImpl = globalThis.fetch,
  analyzeFn = analyzeWithGemini,
} = {}) {
  return async (req, res) => {
    const token = getConfiguredOAuthToken(req);
    if (!token) {
      return res.status(503).json({
        error:
          'Gmail OAuth is not configured. Provide a gmail.readonly OAuth access token or use Demo Inbox Triage / Paste Raw Gmail mode.',
        code: 'GMAIL_OAUTH_NOT_CONFIGURED',
        scopes: GMAIL_SCOPES,
      });
    }

    try {
      const listRes = await fetchImpl(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5',
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!listRes.ok) {
        return res.status(listRes.status === 401 ? 401 : 502).json({
          error:
            listRes.status === 401
              ? 'Gmail OAuth token is invalid or expired.'
              : 'Unable to fetch recent messages from Gmail API.',
          code: listRes.status === 401 ? 'GMAIL_UNAUTHORIZED' : 'GMAIL_UPSTREAM_ERROR',
        });
      }

      const listData = await listRes.json();
      const messageRefs = Array.isArray(listData.messages) ? listData.messages.slice(0, 5) : [];

      if (messageRefs.length === 0) {
        return res.json({ count: 0, results: [], source: 'gmail-api' });
      }

      const items = await Promise.all(
        messageRefs.map(async (ref) => {
          const msgRes = await fetchImpl(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(ref.id)}?format=metadata&metadataHeaders=From&metadataHeaders=Reply-To&metadataHeaders=Subject`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          if (!msgRes.ok) return null;
          const msg = await msgRes.json();
          const headers = msg?.payload?.headers || [];
          const findHeader = (name) =>
            headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || '';

          const fromParsed = parseFromHeader(findHeader('From'));
          const replyToParsed = parseFromHeader(findHeader('Reply-To'));

          return {
            id: `gmail-${ref.id}`,
            senderName: fromParsed.senderName,
            senderEmail: fromParsed.senderEmail,
            replyTo: replyToParsed.senderEmail,
            subject: findHeader('Subject') || '(No subject)',
            body: msg.snippet || 'No snippet available in Gmail metadata.',
          };
        })
      );

      const validItems = items.filter(Boolean);
      const results = await runEmailBatchTriage(validItems, analyzeFn);

      return res.json({
        count: results.length,
        results,
        source: 'gmail-api',
        analyzedAt: new Date().toISOString(),
      });
    } catch {
      return res.status(502).json({
        error: 'Failed to communicate with Gmail API.',
        code: 'GMAIL_UPSTREAM_ERROR',
      });
    }
  };
}
