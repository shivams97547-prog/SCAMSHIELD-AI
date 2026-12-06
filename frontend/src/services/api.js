/**
 * Frontend API client for SCAMSHIELD AI backend.
 * All Gemini AI requests happen strictly on the Express backend.
 */

export async function fetchHealth() {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) {
      return { reachable: false, phase: 2, aiConfigured: false };
    }
    const data = await response.json();
    return {
      reachable: true,
      phase: data.phase ?? 2,
      aiConfigured: Boolean(data.aiConfigured),
    };
  } catch {
    return { reachable: false, phase: 2, aiConfigured: false };
  }
}

export async function fetchGmailStatus() {
  try {
    const response = await fetch('/api/gmail/status');
    if (!response.ok) {
      return { configured: false, mode: 'demo-triage', reachable: false };
    }
    const data = await response.json();
    return {
      reachable: true,
      configured: Boolean(data.configured),
      mode: data.mode || 'demo-triage',
      message: data.message || '',
    };
  } catch {
    return { configured: false, mode: 'demo-triage', reachable: false };
  }
}

async function postJson(url, payload) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Backend server is offline or unreachable. Start it with "npm run dev:backend" (port 5001) and try again.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 503 && data?.code === 'AI_NOT_CONFIGURED') {
      throw new Error(
        data?.error ||
          'GEMINI_API_KEY is missing on the backend. Add GEMINI_API_KEY to backend/.env and restart the server.'
      );
    }
    throw new Error(
      data?.error || `Request failed (${response.status}). Please check your input and try again.`
    );
  }

  return data;
}

export function analyzeSubmission(type, payload) {
  return postJson(`/api/analyze/${type}`, payload);
}

export function scanGmailBatch(items) {
  return postJson('/api/analyze/gmail-batch', { items });
}

export function scanGmailRecent(accessToken = '') {
  return postJson('/api/gmail/scan-recent', accessToken ? { accessToken } : {});
}
