export const SAMPLE_REPORTS = [
  {
    id: 'rep-sms-bank-otp',
    category: 'message',
    channel: 'SMS',
    title: 'Urgent Bank Account Suspension + OTP Request',
    submittedPreview:
      'ALERT: Your CrestTrust checking account is suspended due to unusual login. Verify within 2 hours at http://cresttrust-verify-now.top/auth and reply with your 6-digit OTP to unlock.',
    verdictLabel: 'Critical Risk Indicators',
    riskLevel: 'Critical',
    riskScore: 94,
    confidenceStatus: 'Sufficient Evidence',
    uncertaintyNote:
      'Multiple high-severity phishing and credential-harvesting patterns were identified directly in the submitted text.',
    summary:
      'This message combines artificial urgency, an impersonated financial brand, a lookalike non-bank domain (.top), and a direct request for a one-time passcode (OTP). Legitimate banks never ask you to reply with an OTP or sign in through unsolicited SMS links.',
    warnings: [
      {
        id: 'w1',
        title: 'Direct Request for One-Time Passcode (OTP)',
        severity: 'Critical',
        excerpt: 'reply with your 6-digit OTP to unlock',
        explanation:
          'OTPs authorize logins or money transfers. Anyone asking you to share or forward an OTP is attempting to bypass your two-factor authentication.',
      },
      {
        id: 'w2',
        title: 'Lookalike Domain on High-Abuse TLD',
        severity: 'Critical',
        excerpt: 'http://cresttrust-verify-now.top/auth',
        explanation:
          'The link uses plain HTTP (unencrypted) and an unrelated ".top" domain mimicking a bank name instead of an official institutional domain.',
      },
      {
        id: 'w3',
        title: 'Artificial 2-Hour Countdown Urgency',
        severity: 'High',
        excerpt: 'Verify within 2 hours',
        explanation:
          'Scammers create extreme time pressure to rush you into acting before you check your banking app or call customer support.',
      },
    ],
    recommendations: [
      'Do not click the link or reply with any passcode, PIN, or personal details.',
      'Open your bank’s official app directly or type its official web address manually to check your account status.',
      'If you already shared an OTP or entered credentials, contact your bank immediately using the phone number on the back of your card.',
      'Block and report the sender number to your mobile carrier.',
    ],
    analyzedAt: 'Sample Case • Suspicious',
    isLegitimateSample: false,
  },
  {
    id: 'rep-sms-legit-appointment',
    category: 'message',
    channel: 'SMS',
    title: 'Standard Clinic Appointment Reminder (No Link / No Credential Ask)',
    submittedPreview:
      'Reminder: You have a dental checkup tomorrow at 10:30 AM with Northside Dental Clinic, 410 Oak Ave. Reply C to confirm or call our front desk at (555) 014-8820 to reschedule.',
    verdictLabel: 'Low Risk Indicators',
    riskLevel: 'Low',
    riskScore: 12,
    confidenceStatus: 'Limited Context',
    uncertaintyNote:
      'No common scam triggers were found in the wording, though text inspection alone cannot verify whether the phone number belongs to your actual clinic.',
    summary:
      'The message contains routine scheduling details without suspicious links, payment requests, threats, or requests for sensitive information. Always confirm the callback number matches your clinic’s known contact.',
    warnings: [
      {
        id: 'w-legit-1',
        title: 'Sender Identity Cannot Be Verified from Text Alone',
        severity: 'Low',
        excerpt: 'call our front desk at (555) 014-8820',
        explanation:
          'Cross-check the phone number against your clinic’s official website or appointment card.',
      },
    ],
    recommendations: [
      'Verify that you actually scheduled an appointment at Northside Dental Clinic.',
      'Dial the number saved from your previous clinic visit rather than trusting an unverified number.',
    ],
    analyzedAt: 'Sample Case • Legitimate',
    isLegitimateSample: true,
  },
  {
    id: 'rep-url-typosquat',
    category: 'url',
    channel: 'URL',
    title: 'Typosquatted Payment Portal with Subdomain Deception',
    submittedPreview:
      'https://paypal.com.security-session-update.xn--p1ai-check.example/signin?token=9941',
    verdictLabel: 'High Risk Indicators',
    riskLevel: 'High',
    riskScore: 86,
    confidenceStatus: 'Sufficient Evidence',
    uncertaintyNote:
      'Assessed purely from static URL structure. SCAMSHIELD AI never visits or fetches suspicious URLs.',
    summary:
      'The URL places a trusted brand name ("paypal.com") inside a subdomain to trick readers at a glance, while the actual registered domain belongs to an unrelated third party.',
    warnings: [
      {
        id: 'u1',
        title: 'Brand Name Misplaced as a Subdomain',
        severity: 'Critical',
        excerpt: 'paypal.com.security-session-update...',
        explanation:
          'In a web address, the real website owner is right before the first single slash ("/"). Putting "paypal.com" earlier in the address disguises an unrelated domain.',
      },
      {
        id: 'u2',
        title: 'Punycode / Internationalized Prefix Pattern',
        severity: 'High',
        excerpt: 'xn--p1ai-check',
        explanation:
          'URLs containing "xn--" prefixes can indicate Punycode encoding used to mimic Latin letters.',
      },
      {
        id: 'u3',
        title: 'Security Lure Keywords in Hostname',
        severity: 'Medium',
        excerpt: 'security-session-update',
        explanation:
          'Legitimate login portals rarely create domains stuffed with words like "security" or "session-update".',
      },
    ],
    recommendations: [
      'Do not open this link or enter any login credentials.',
      'Check your account by opening a fresh browser tab and typing the official domain yourself.',
    ],
    analyzedAt: 'Sample Case • Suspicious',
    isLegitimateSample: false,
  },
  {
    id: 'rep-url-legit-docs',
    category: 'url',
    channel: 'URL',
    title: 'Clean Official Documentation Link',
    submittedPreview: 'https://developer.mozilla.org/en-US/docs/Web/Security',
    verdictLabel: 'Low Risk Indicators',
    riskLevel: 'Low',
    riskScore: 8,
    confidenceStatus: 'Static Structure Only',
    uncertaintyNote:
      'Static inspection finds no deceptive URL patterns, but absence of warning signs never guarantees a site is completely safe.',
    summary:
      'The URL uses HTTPS and points directly to a clean documentation path without obfuscation, IP addresses, URL shorteners, or misleading subdomains.',
    warnings: [
      {
        id: 'u-legit-1',
        title: 'No Live Site Check Performed (By Design)',
        severity: 'Low',
        excerpt: 'Static analysis only',
        explanation:
          'SCAMSHIELD AI does not visit links automatically. Only open URLs from sources you recognize and trust.',
      },
    ],
    recommendations: [
      'Confirm the domain matches the exact organization you expect to visit.',
      'Keep your browser up to date.',
    ],
    analyzedAt: 'Sample Case • Legitimate',
    isLegitimateSample: true,
  },
  {
    id: 'rep-email-invoice',
    category: 'email',
    channel: 'Email',
    title: 'Spoofed Executive Wire Request / Urgent Invoice',
    submittedPreview:
      'From: "CFO Billing Desk" <billing-dept-urgent@mail-notify-corp.com> | Subject: OVERDUE: Immediate Wire Settlement Required Today',
    verdictLabel: 'High Risk Indicators',
    riskLevel: 'High',
    riskScore: 82,
    confidenceStatus: 'Sufficient Evidence',
    uncertaintyNote:
      'Header authentication records (SPF/DKIM/DMARC) are not verified without raw mail server headers; verdict is based on sender mismatch and social engineering language.',
    summary:
      'The display name imitates an internal finance desk while the actual sender domain is an external lookalike domain. The email combines urgency with pressure to bypass phone verification.',
    warnings: [
      {
        id: 'e1',
        title: 'Display Name vs. Domain Mismatch',
        severity: 'High',
        excerpt: '"CFO Billing Desk" <...@mail-notify-corp.com>',
        explanation:
          'Anyone can type any display name in an email client. Always inspect the actual domain after the "@" symbol.',
      },
      {
        id: 'e2',
        title: 'Pressure to Bypass Verification',
        severity: 'High',
        excerpt: 'do not call, reply only here',
        explanation:
          'Business Email Compromise (BEC) scams discourage phone verification so the victim cannot confirm with a colleague.',
      },
    ],
    recommendations: [
      'Verify any payment or bank-detail change request via a known internal phone number.',
      'Never reply directly to the suspicious email address to confirm authenticity.',
    ],
    analyzedAt: 'Sample Case • Suspicious',
    isLegitimateSample: false,
  },
  {
    id: 'rep-email-legit-library',
    category: 'email',
    channel: 'Email',
    title: 'Standard Library Hold Notification (No Credential Ask)',
    submittedPreview:
      'From: "City Public Library" <notices@citylibrary.org> | Subject: Hold Ready for Pickup: Designing Secure Systems',
    verdictLabel: 'Low Risk Indicators',
    riskLevel: 'Low',
    riskScore: 10,
    confidenceStatus: 'Limited Context',
    uncertaintyNote:
      'No phishing lures or payment demands appear in the text, though raw SPF/DKIM/DMARC headers are not inspected here.',
    summary:
      'The message gives routine hold-shelf instructions and explicitly states it will not ask for your PIN or payment details.',
    warnings: [
      {
        id: 'e-legit-1',
        title: 'Mail Authentication Headers Not Included',
        severity: 'Low',
        excerpt: 'notices@citylibrary.org',
        explanation:
          'Text-only email inspection cannot verify SPF/DKIM records. Always navigate to portals via your own bookmark.',
      },
    ],
    recommendations: [
      'Open your library website directly in a browser tab rather than clicking email links.',
    ],
    analyzedAt: 'Sample Case • Legitimate',
    isLegitimateSample: true,
  },
  {
    id: 'rep-offer-giveaway',
    category: 'offer',
    channel: 'Promotion',
    title: 'Fake Smartphone Giveaway Requiring Gift Card Fee',
    submittedPreview:
      'CONGRATULATIONS! You are 1 of 5 winners of a brand-new Flagship Pro Phone ($1,299 value)! Pay only $4.95 shipping via prepaid gift card or crypto wallet within 15 minutes to claim!',
    verdictLabel: 'Critical Risk Indicators',
    riskLevel: 'Critical',
    riskScore: 96,
    confidenceStatus: 'Sufficient Evidence',
    uncertaintyNote: 'Multiple classic advance-fee scam indicators are present in the promotion text.',
    summary:
      'This promotion exhibits textbook advance-fee fraud: an unsolicited high-value prize, a 15-minute countdown timer, and a demand for irreversible payment methods (gift cards or cryptocurrency).',
    warnings: [
      {
        id: 'o1',
        title: 'Irreversible Payment Method Demanded',
        severity: 'Critical',
        excerpt: 'prepaid gift card or crypto wallet',
        explanation:
          'Legitimate retailers never ask for gift card codes or crypto transfers for shipping fees.',
      },
      {
        id: 'o2',
        title: 'Unsolicited Prize + Extreme Scarcity Timer',
        severity: 'High',
        excerpt: '1 of 5 winners ... within 15 minutes',
        explanation:
          'Claiming you won a contest you never entered and adding a short countdown are designed to override skepticism.',
      },
    ],
    recommendations: [
      'Close the page or message immediately and do not purchase gift cards or send crypto.',
      'If you shared card numbers on a linked form, contact your card issuer immediately.',
    ],
    analyzedAt: 'Sample Case • Suspicious',
    isLegitimateSample: false,
  },
  {
    id: 'rep-offer-legit-sale',
    category: 'offer',
    channel: 'Promotion',
    title: 'Standard Store Seasonal Paperback Discount',
    submittedPreview:
      'Weekend Member Appreciation: Enjoy 15% off all paperback titles in-store or on our official website through Sunday evening with code READ15 at checkout.',
    verdictLabel: 'Low Risk Indicators',
    riskLevel: 'Low',
    riskScore: 9,
    confidenceStatus: 'Limited Context',
    uncertaintyNote:
      'The offer wording matches a normal retail promotion, though you should always verify the checkout URL belongs to the real store.',
    summary:
      'A modest 15% seasonal discount with standard checkout and no upfront fees, prize claims, or irreversible payment demands.',
    warnings: [
      {
        id: 'o-legit-1',
        title: 'Verify Merchant Domain Before Checkout',
        severity: 'Low',
        excerpt: 'on our official website',
        explanation:
          'Type the store’s real web address yourself before entering payment details.',
      },
    ],
    recommendations: [
      'Visit the bookshop’s official website directly or shop in-store.',
      'Use a standard payment method with buyer protection.',
    ],
    analyzedAt: 'Sample Case • Legitimate',
    isLegitimateSample: true,
  },
];

export const SCANNER_SAMPLES = {
  message: [
    {
      label: 'Suspicious Bank OTP SMS',
      isSuspicious: true,
      reportId: 'rep-sms-bank-otp',
      fields: {
        channel: 'SMS',
        sender: '+1-800-555-0199 (unverified)',
        content:
          'ALERT: Your CrestTrust checking account is suspended due to unusual login. Verify within 2 hours at http://cresttrust-verify-now.top/auth and reply with your 6-digit OTP to unlock.',
      },
    },
    {
      label: 'Legitimate Clinic Reminder',
      isSuspicious: false,
      reportId: 'rep-sms-legit-appointment',
      fields: {
        channel: 'SMS',
        sender: 'Northside Dental',
        content:
          'Reminder: You have a dental checkup tomorrow at 10:30 AM with Northside Dental Clinic, 410 Oak Ave. Reply C to confirm or call our front desk at (555) 014-8820 to reschedule.',
      },
    },
  ],
  url: [
    {
      label: 'Subdomain Spoof URL',
      isSuspicious: true,
      reportId: 'rep-url-typosquat',
      fields: {
        url: 'https://paypal.com.security-session-update.xn--p1ai-check.example/signin?token=9941',
        context: 'Received inside a text message claiming my account was locked.',
      },
    },
    {
      label: 'Official MDN Docs URL',
      isSuspicious: false,
      reportId: 'rep-url-legit-docs',
      fields: {
        url: 'https://developer.mozilla.org/en-US/docs/Web/Security',
        context: 'Shared in a software engineering study group.',
      },
    },
  ],
  email: [
    {
      label: 'Urgent Spoofed Wire Email',
      isSuspicious: true,
      reportId: 'rep-email-invoice',
      fields: {
        senderName: 'CFO Billing Desk',
        senderEmail: 'billing-dept-urgent@mail-notify-corp.com',
        subject: 'OVERDUE: Immediate Wire Settlement Required Today',
        body: 'Hello,\n\nWe updated our banking routing details for today’s confidential vendor settlement. Please process $14,800 immediately before 4 PM. Do not call the main office as I am in board meetings—reply only to this email with the wire receipt.\n\nRegards,\nCFO Billing Desk',
      },
    },
    {
      label: 'Legitimate Library Notice',
      isSuspicious: false,
      reportId: 'rep-email-legit-library',
      fields: {
        senderName: 'City Public Library',
        senderEmail: 'notices@citylibrary.org',
        subject: 'Hold Ready for Pickup: Designing Secure Systems',
        body: 'Hi Reader,\n\nYour requested book is ready at the Downtown Branch hold shelf until Friday. Manage your holds anytime by signing in through our official catalog website. We will never ask for your library PIN or payment details by email.',
      },
    },
  ],
  offer: [
    {
      label: 'Fake Prize + Gift Card Fee',
      isSuspicious: true,
      reportId: 'rep-offer-giveaway',
      fields: {
        brandClaimed: 'GlobalTech Rewards',
        claimedOffer: 'Free Flagship Pro Phone ($1,299) — $4.95 shipping',
        paymentRequested: 'Prepaid gift card or crypto wallet',
        offerText:
          'CONGRATULATIONS! You are 1 of 5 winners of a brand-new Flagship Pro Phone ($1,299 value)! Pay only $4.95 shipping via prepaid gift card or crypto wallet within 15 minutes to claim!',
      },
    },
    {
      label: 'Normal Store Seasonal Sale',
      isSuspicious: false,
      reportId: 'rep-offer-legit-sale',
      fields: {
        brandClaimed: 'Local Bookshop Co-op',
        claimedOffer: '15% off paperbacks this weekend',
        paymentRequested: 'Standard checkout (card at register or official site)',
        offerText:
          'Weekend Member Appreciation: Enjoy 15% off all paperback titles in-store or on our official website through Sunday evening with code READ15 at checkout.',
      },
    },
  ],
};

export const SAFETY_GUIDES = [
  {
    id: 'otp-rule',
    title: 'Never Share OTPs, PINs, or Passwords',
    category: 'Credential Defense',
    summary:
      'One-time passcodes exist solely to prove it is you authorizing a login or payment. Legitimate support agents will never ask you to read or forward an OTP.',
    actions: [
      'Hang up or stop replying immediately if asked for an OTP or remote-access app install.',
      'Check login alerts inside the official app rather than through message links.',
    ],
  },
  {
    id: 'urgency-tactic',
    title: 'Pause Whenever You See Artificial Urgency',
    category: 'Social Engineering',
    summary:
      'Countdowns ("within 2 hours", "account deleted today", "claim in 15 minutes") are engineered to trigger panic and prevent verification.',
    actions: [
      'Take 60 seconds to verify via an independent channel (official app or phone number on your card/bill).',
      'Be skeptical of instructions saying "keep this confidential" or "do not call".',
    ],
  },
  {
    id: 'url-anatomy',
    title: 'Read Domains Right-to-Left Before Clicking',
    category: 'URL Hygiene',
    summary:
      'Attackers hide real domains behind subdomains (like brand.com.fake-login.top) or swap letters (rn vs m, 0 vs O).',
    actions: [
      'Find the first single "/" after https:// and read just to the left of it — that is the true website.',
      'Prefer typing known bookmarks over clicking links inside texts or urgent emails.',
    ],
  },
  {
    id: 'payment-redflags',
    title: 'Recognize Irreversible Payment Demands',
    category: 'Fraud Prevention',
    summary:
      'Requests to pay fees, fines, or shipping using gift cards, wire transfers, or cryptocurrency are hallmark signs of fraud because transactions cannot be reversed.',
    actions: [
      'Never buy gift cards to pay taxes, tech support, job equipment, or prize shipping.',
      'Use payment methods with buyer protection only on verified merchant websites.',
    ],
  },
];

export const EMERGENCY_CHECKLIST = [
  {
    step: '1. Stop Communication Immediately',
    detail: 'Do not reply, click further links, or send additional money or codes.',
  },
  {
    step: '2. Secure Compromised Accounts',
    detail:
      'If you entered a password anywhere suspicious, change that password immediately on the real site and anywhere else you reused it. Enable MFA using an authenticator app.',
  },
  {
    step: '3. Contact Your Bank or Card Issuer',
    detail:
      'Call the official number on the back of your bank card to freeze affected cards, dispute unauthorized transfers, and flag your account for monitoring.',
  },
  {
    step: '4. Remove Remote Access Tools',
    detail:
      'If a caller convinced you to install remote-desktop software, disconnect from Wi-Fi/internet and uninstall the tool before reconnecting.',
  },
  {
    step: '5. Preserve Evidence & Report',
    detail:
      'Take screenshots of messages, sender addresses, and transaction IDs, then report to your local cybercrime portal and your email/mobile provider.',
  },
];

export const DEMO_GMAIL_INBOX = [
  {
    id: 'demo-gmail-kyc',
    senderName: 'National Bank KYC Compliance',
    senderEmail: 'kyc-alert@secure-bank-verify.top',
    replyTo: 'reverify-desk@gmail.com',
    subject: 'FINAL WARNING: Update Your Bank KYC Within 2 Hours or Account Frozen',
    receivedAt: '10:14 AM',
    body: 'Dear Customer,\n\nYour account has been flagged for incomplete KYC verification. Verify immediately within 2 hours at http://cresttrust-verify-now.top/kyc and confirm your 6-digit OTP to avoid permanent suspension.',
  },
  {
    id: 'demo-gmail-job',
    senderName: 'Talent Onboarding Team',
    senderEmail: 'hr-remote-desk@mail-notify-corp.com',
    replyTo: 'payroll-setup@outlook.com',
    subject: 'Congratulations! Remote Equipment Grant & Immediate Onboarding Fee',
    receivedAt: '9:02 AM',
    body: 'Congratulations! You are selected for our $48/hr remote coordinator role. To release your laptop kit today, please send a $45 refundable shipping fee via prepaid gift card and do not call the main switchboard.',
  },
  {
    id: 'demo-gmail-order',
    senderName: 'Northside Books',
    senderEmail: 'orders@northsidebooks.org',
    replyTo: 'orders@northsidebooks.org',
    subject: 'Order Confirmation #NB-4821 — Designing Secure Systems',
    receivedAt: 'Yesterday',
    body: 'Thank you for your order #NB-4821. Your paperback will ship within 2 business days. You can track your order anytime by signing in directly on our official website.',
  },
];
