const SUSPICIOUS_TLDS = new Set([
  'top',
  'xyz',
  'click',
  'loan',
  'gq',
  'tk',
  'ml',
  'ga',
  'cf',
  'work',
  'zip',
  'mov',
]);

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'is.gd',
  'ow.ly',
  'cutt.ly',
]);

const BRAND_KEYWORDS = [
  'paypal',
  'apple',
  'amazon',
  'microsoft',
  'google',
  'netflix',
  'chase',
  'wellsfargo',
  'bankofamerica',
  'citibank',
  'usps',
  'fedex',
  'dhl',
  'irs',
];

const FREE_WEBMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'proton.me',
  'aol.com',
]);

const TEXT_RULES = [
  {
    code: 'OTP_OR_CREDENTIAL_ASK',
    title: 'Request for OTP, Password, or Sensitive Credentials',
    severity: 'Critical',
    weight: 42,
    regex:
      /\b(otp|one[- ]time\s*(passcode|password|code)|verification\s*code|pin\s*number|cvv|password|passcode|ssn|social\s*security)\b/i,
    explanation:
      'Legitimate organizations never ask you to reply with one-time passcodes, PINs, or passwords.',
  },
  {
    code: 'IRREVERSIBLE_PAYMENT',
    title: 'Irreversible Payment or Upfront Fee Demand',
    severity: 'Critical',
    weight: 38,
    regex:
      /\b(gift\s*card|prepaid\s*card|crypto(\s*wallet)?|bitcoin|usdt|wire\s*transfer|western\s*union|moneygram|shipping\s*fee|release\s*fee|processing\s*fee|customs\s*fee)\b/i,
    explanation:
      'Demanding gift cards, cryptocurrency, or wire transfers makes funds virtually impossible to recover.',
  },
  {
    code: 'ARTIFICIAL_URGENCY',
    title: 'Artificial Urgency or Countdown Pressure',
    severity: 'High',
    weight: 22,
    regex:
      /\b(within\s*\d+\s*(minute|min|hour|hr)s?|immediately|final\s*warning|account\s*(is\s*)?(suspended|locked|frozen|closed)|overdue|expires\s*today|act\s*now|urgent\s*action)\b/i,
    explanation:
      'Scammers manufacture time pressure to stop you from verifying the claim through official channels.',
  },
  {
    code: 'SECRECY_BYPASS',
    title: 'Pressure to Bypass Normal Verification',
    severity: 'High',
    weight: 24,
    regex:
      /\b(do\s*not\s*call|don['’]t\s*call|reply\s*only\s*(here|to\s*this)|keep\s*(this\s*)?(confidential|secret|private)|bypass)\b/i,
    explanation:
      'Discouraging phone calls or independent checks is a classic social engineering tactic.',
  },
  {
    code: 'UNSOLICITED_PRIZE',
    title: 'Unsolicited Prize or Too-Good-To-Be-True Reward',
    severity: 'High',
    weight: 22,
    regex:
      /\b(congratulations|1\s*of\s*\d+\s*winners|selected\s*winner|claim\s*your\s*(prize|reward|gift)|free\s*(iphone|smartphone|gift|grant))\b/i,
    explanation:
      'Unexpected prize announcements are frequently used to lure victims into paying fake fees or sharing personal details.',
  },
];

/**
 * Statically inspect a URL string without making any network requests.
 */
export function analyzeUrlLexical(rawUrl) {
  const signals = [];
  let parsed;
  try {
    const normalized = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    parsed = new URL(normalized);
  } catch {
    return { valid: false, signals };
  }

  const host = parsed.hostname.toLowerCase();
  const labels = host.split('.').filter(Boolean);
  const tld = labels[labels.length - 1] || '';

  if (/^http:\/\//i.test(rawUrl.trim())) {
    signals.push({
      code: 'PLAIN_HTTP',
      title: 'Unencrypted HTTP Link',
      severity: 'Medium',
      weight: 16,
      evidence: rawUrl.trim(),
      explanation: 'The link uses plain HTTP instead of HTTPS encryption.',
    });
  }

  if (parsed.username || parsed.password || rawUrl.includes('@')) {
    signals.push({
      code: 'AT_SYMBOL_OBFUSCATION',
      title: 'Userinfo / "@" Authority Obfuscation',
      severity: 'High',
      weight: 30,
      evidence: host,
      explanation:
        'An "@" inside a web address can disguise the real destination domain that follows it.',
    });
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) {
    signals.push({
      code: 'IP_LITERAL_HOST',
      title: 'Raw IP Address Used Instead of Domain Name',
      severity: 'High',
      weight: 30,
      evidence: host,
      explanation:
        'Legitimate consumer services rarely ask users to sign in via raw IP addresses.',
    });
  }

  if (host.includes('xn--')) {
    signals.push({
      code: 'PUNYCODE_HOMOGLYPH_RISK',
      title: 'Punycode Internationalized Domain Prefix (xn--)',
      severity: 'High',
      weight: 28,
      evidence: host,
      explanation:
        'Punycode prefixes can encode lookalike non-Latin characters to imitate trusted brands.',
    });
  }

  if (SHORTENER_HOSTS.has(host)) {
    signals.push({
      code: 'URL_SHORTENER',
      title: 'URL Shortener Hides True Destination',
      severity: 'Medium',
      weight: 18,
      evidence: host,
      explanation:
        'Shortened links obscure the final website address until clicked.',
    });
  }

  if (SUSPICIOUS_TLDS.has(tld)) {
    signals.push({
      code: 'HIGH_ABUSE_TLD',
      title: `Uncommon or High-Abuse Top-Level Domain (.${tld})`,
      severity: 'Medium',
      weight: 20,
      evidence: `.${tld}`,
      explanation: `Official institutions rarely host login or billing portals on ".${tld}" domains.`,
    });
  }

  if (labels.length >= 4) {
    signals.push({
      code: 'EXCESSIVE_SUBDOMAINS',
      title: 'Deeply Nested Subdomain Structure',
      severity: 'Medium',
      weight: 16,
      evidence: host,
      explanation:
        'Extra subdomain layers are often used to push the true domain name out of view on mobile screens.',
    });
  }

  const registrableCore = labels.slice(-2).join('.');
  const subdomainPart = labels.slice(0, -2).join('.');
  const spoofedBrand = BRAND_KEYWORDS.find(
    (brand) => subdomainPart.includes(brand) && !registrableCore.startsWith(brand)
  );
  if (spoofedBrand) {
    signals.push({
      code: 'BRAND_IN_SUBDOMAIN',
      title: 'Trusted Brand Name Misplaced Inside Subdomain',
      severity: 'Critical',
      weight: 38,
      evidence: host,
      explanation: `The domain places "${spoofedBrand}" in a subdomain while the actual registered domain is "${registrableCore}".`,
    });
  }

  return {
    valid: true,
    scheme: parsed.protocol.replace(':', ''),
    hostname: host,
    registrableApprox: registrableCore,
    signals,
  };
}

function extractUrlsFromText(text) {
  const matches = text.match(/https?:\/\/[^\s<>"']+/gi) || [];
  return [...new Set(matches)].slice(0, 5);
}

/**
 * Extract static heuristic signals for any scanner type without network calls.
 */
export function extractHeuristics(type, payload) {
  const signals = [];
  const textToScan = [
    payload.content,
    payload.subject,
    payload.body,
    payload.rawHeaders,
    payload.offerText,
    payload.context,
    payload.claimedOffer,
  ]
    .filter(Boolean)
    .join('\n');

  for (const rule of TEXT_RULES) {
    const match = textToScan.match(rule.regex);
    if (match) {
      signals.push({
        code: rule.code,
        title: rule.title,
        severity: rule.severity,
        weight: rule.weight,
        evidence: match[0],
        explanation: rule.explanation,
      });
    }
  }

  if (type === 'url' && payload.url) {
    const urlResult = analyzeUrlLexical(payload.url);
    signals.push(...urlResult.signals);
  } else {
    for (const foundUrl of extractUrlsFromText(textToScan)) {
      const urlResult = analyzeUrlLexical(foundUrl);
      signals.push(...urlResult.signals);
    }
  }

  if (type === 'email' && payload.senderEmail) {
    const emailMatch = payload.senderEmail.toLowerCase().match(/@([a-z0-9.-]+)$/);
    const senderDomain = emailMatch ? emailMatch[1] : '';
    const display = (payload.senderName || '').toLowerCase();

    if (
      senderDomain &&
      FREE_WEBMAIL_DOMAINS.has(senderDomain) &&
      /\b(bank|support|billing|cfo|security|admin|payroll|helpdesk)\b/.test(display)
    ) {
      signals.push({
        code: 'WEBMAIL_CORPORATE_IMPERSONATION',
        title: 'Institutional Display Name Using Free Webmail Domain',
        severity: 'High',
        weight: 26,
        evidence: `${payload.senderName} <${payload.senderEmail}>`,
        explanation:
          'Official corporate or billing departments rarely send urgent requests from consumer webmail addresses.',
      });
    }

    if (
      senderDomain &&
      /(notify|verify|urgent|secure|update|billing)-/.test(senderDomain)
    ) {
      signals.push({
        code: 'SUSPICIOUS_SENDER_DOMAIN',
        title: 'Lookalike Lure Keywords in Sender Domain',
        severity: 'High',
        weight: 24,
        evidence: senderDomain,
        explanation:
          'Domains combining words like "notify", "verify", or "urgent" with hyphens are common in impersonation campaigns.',
      });
    }

    if (payload.replyTo) {
      const replyMatch = payload.replyTo.toLowerCase().match(/@([a-z0-9.-]+)/);
      const replyDomain = replyMatch ? replyMatch[1] : '';
      if (senderDomain && replyDomain && senderDomain !== replyDomain) {
        signals.push({
          code: 'REPLY_TO_MISMATCH',
          title: 'Reply-To Domain Differs from Sender Domain',
          severity: 'High',
          weight: 26,
          evidence: `From: @${senderDomain} vs Reply-To: @${replyDomain}`,
          explanation:
            'Replies are routed to a different domain than the visible sender, a common phishing and BEC technique.',
        });
      }
    }
  }

  if (type === 'email' && payload.rawHeaders) {
    const authFail = payload.rawHeaders.match(/\b(spf|dkim|dmarc)=(fail|softfail|temperror)\b/i);
    if (authFail) {
      signals.push({
        code: 'EMAIL_AUTH_FAILURE',
        title: `Email Authentication Check Failed (${authFail[1].toUpperCase()})`,
        severity: 'High',
        weight: 28,
        evidence: authFail[0],
        explanation:
          'Mail header authentication indicates the sending server may not be authorized to send for the claimed domain.',
      });
    }
  }

  if (
    type === 'offer' &&
    payload.paymentRequested &&
    /(gift\s*card|crypto|wire)/i.test(payload.paymentRequested)
  ) {
    const alreadyAdded = signals.some((s) => s.code === 'IRREVERSIBLE_PAYMENT');
    if (!alreadyAdded) {
      signals.push({
        code: 'IRREVERSIBLE_PAYMENT_SELECTED',
        title: 'Non-Reversible Payment Method Selected',
        severity: 'Critical',
        weight: 38,
        evidence: payload.paymentRequested,
        explanation:
          'Gift cards, crypto, and wire transfers offer little to no fraud recovery once sent.',
      });
    }
  }

  const totalWeight = signals.reduce((sum, item) => sum + (item.weight || 0), 0);
  const suggestedScore = Math.min(98, totalWeight);

  let suggestedLevel = 'Low';
  if (suggestedScore >= 75) suggestedLevel = 'Critical';
  else if (suggestedScore >= 50) suggestedLevel = 'High';
  else if (suggestedScore >= 22) suggestedLevel = 'Medium';

  return {
    signals: signals.map(({ weight: _w, ...rest }) => rest),
    suggestedScore,
    suggestedLevel,
  };
}
