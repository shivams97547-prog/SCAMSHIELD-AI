import { config } from '../config/env.js';

function sanitizeText(value, { preserveNewlines = false } = {}) {
  if (typeof value !== 'string') return '';
  const stripped = preserveNewlines
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    : value.replace(/[\u0000-\u001F\u007F]/g, ' ');
  return stripped.trim();
}

function validateRequiredText(raw, label, minLen, maxLen, preserveNewlines = true) {
  const cleaned = sanitizeText(raw, { preserveNewlines });
  if (!cleaned) {
    return { ok: false, error: `${label} is required and cannot be empty.` };
  }
  if (cleaned.length < minLen) {
    return {
      ok: false,
      error: `${label} must be at least ${minLen} characters long.`,
    };
  }
  if (cleaned.length > maxLen) {
    return {
      ok: false,
      error: `${label} exceeds the maximum limit of ${maxLen} characters.`,
    };
  }
  return { ok: true, value: cleaned };
}

function validateOptionalText(raw, maxLen, fallback = '') {
  if (raw === undefined || raw === null) return fallback;
  return sanitizeText(String(raw)).slice(0, maxLen);
}

export function validateMessagePayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, statusCode: 400, error: 'Request body must be a JSON object.' };
  }

  const contentCheck = validateRequiredText(
    body.content,
    'Message content',
    10,
    Math.min(5000, config.maxInputLength)
  );
  if (!contentCheck.ok) {
    return { valid: false, statusCode: 400, error: contentCheck.error };
  }

  return {
    valid: true,
    data: {
      channel: validateOptionalText(body.channel, 40, 'SMS') || 'SMS',
      sender: validateOptionalText(body.sender, 120, ''),
      content: contentCheck.value,
    },
  };
}

export function validateUrlPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, statusCode: 400, error: 'Request body must be a JSON object.' };
  }

  const urlCheck = validateRequiredText(body.url, 'URL', 4, config.maxUrlLength, false);
  if (!urlCheck.ok) {
    return { valid: false, statusCode: 400, error: urlCheck.error };
  }

  if (/\s/.test(urlCheck.value)) {
    return {
      valid: false,
      statusCode: 400,
      error: 'URL cannot contain spaces or line breaks.',
    };
  }

  if (/^(javascript|data|vbscript|file):/i.test(urlCheck.value)) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Only web URLs (http or https) can be inspected.',
    };
  }

  let parsed;
  try {
    const normalized = /^https?:\/\//i.test(urlCheck.value)
      ? urlCheck.value
      : `https://${urlCheck.value}`;
    parsed = new URL(normalized);
  } catch {
    return {
      valid: false,
      statusCode: 400,
      error: 'Invalid URL format. Check for missing domain or malformed characters.',
    };
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    return {
      valid: false,
      statusCode: 400,
      error: 'URL must include a valid domain name (for example, example.com).',
    };
  }

  return {
    valid: true,
    data: {
      url: urlCheck.value,
      normalizedUrl: parsed.toString(),
      context: validateOptionalText(body.context, 1000, ''),
    },
  };
}

export function validateEmailPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, statusCode: 400, error: 'Request body must be a JSON object.' };
  }

  const rawHeaders = sanitizeText(body.rawHeaders || '', { preserveNewlines: true }).slice(
    0,
    12000
  );
  const rawBody = sanitizeText(body.body || '', { preserveNewlines: true });

  if (!rawHeaders && rawBody.length < 15) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Email body must be at least 15 characters long (or paste raw Gmail headers).',
    };
  }

  if (rawBody.length > config.maxInputLength) {
    return {
      valid: false,
      statusCode: 400,
      error: `Email body exceeds the maximum limit of ${config.maxInputLength} characters.`,
    };
  }

  if (rawHeaders && rawHeaders.length < 30 && rawBody.length < 15) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Please provide at least 30 characters of raw email headers or 15 characters of email body.',
    };
  }

  return {
    valid: true,
    data: {
      senderName: validateOptionalText(body.senderName, 140, ''),
      senderEmail: validateOptionalText(body.senderEmail, 200, ''),
      replyTo: validateOptionalText(body.replyTo, 200, ''),
      subject: validateOptionalText(body.subject, 250, ''),
      body: rawBody,
      rawHeaders,
    },
  };
}

export function validateGmailBatchPayload(body) {
  if (!body || typeof body !== 'object' || !Array.isArray(body.items)) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Request body must include an items array of emails.',
    };
  }

  if (body.items.length === 0 || body.items.length > 5) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Batch scan accepts between 1 and 5 emails at a time.',
    };
  }

  const validatedItems = [];
  for (let i = 0; i < body.items.length; i += 1) {
    const check = validateEmailPayload(body.items[i]);
    if (!check.valid) {
      return {
        valid: false,
        statusCode: 400,
        error: `Item ${i + 1}: ${check.error}`,
      };
    }
    validatedItems.push({
      id: validateOptionalText(body.items[i]?.id, 80, `gmail-${i + 1}`) || `gmail-${i + 1}`,
      ...check.data,
    });
  }

  return { valid: true, data: { items: validatedItems } };
}

export function validateOfferPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, statusCode: 400, error: 'Request body must be a JSON object.' };
  }

  const textCheck = validateRequiredText(
    body.offerText,
    'Offer or promotion text',
    15,
    Math.min(5000, config.maxInputLength)
  );
  if (!textCheck.ok) {
    return { valid: false, statusCode: 400, error: textCheck.error };
  }

  return {
    valid: true,
    data: {
      brandClaimed: validateOptionalText(body.brandClaimed, 120, ''),
      claimedOffer: validateOptionalText(body.claimedOffer, 140, ''),
      paymentRequested: validateOptionalText(body.paymentRequested, 120, 'Not specified'),
      offerText: textCheck.value,
    },
  };
}

const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_SCREENSHOT_BYTES = 4 * 1024 * 1024;

function matchesImageMagicBytes(buffer, mimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function validateScreenshotPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, statusCode: 400, error: 'Request body must be a JSON object.' };
  }

  let mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  if (mimeType === 'image/jpg') mimeType = 'image/jpeg';

  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Unsupported image format. Please upload a PNG, JPG, or WEBP screenshot.',
    };
  }

  if (typeof body.imageBase64 !== 'string' || !body.imageBase64.trim()) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Screenshot image data is required.',
    };
  }

  const rawBase64 = body.imageBase64
    .trim()
    .replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

  if (!/^[A-Za-z0-9+/=]+$/.test(rawBase64)) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Invalid base64 image payload.',
    };
  }

  const buffer = Buffer.from(rawBase64, 'base64');
  if (buffer.length === 0) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Uploaded screenshot image is empty.',
    };
  }

  if (buffer.length > MAX_SCREENSHOT_BYTES) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Screenshot exceeds the 4 MB maximum file size limit.',
    };
  }

  if (!matchesImageMagicBytes(buffer, mimeType)) {
    return {
      valid: false,
      statusCode: 400,
      error: 'Image file signature does not match the declared PNG, JPG, or WEBP type.',
    };
  }

  return {
    valid: true,
    data: {
      imageBase64: rawBase64,
      mimeType,
      byteLength: buffer.length,
      channel: validateOptionalText(body.channel, 40, 'Notification') || 'Notification',
      context: validateOptionalText(body.context, 1000, ''),
    },
  };
}
