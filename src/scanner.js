// LeakGuard core scanner — pure, no network, no LLM. ESM version for Forge.
// Input: issue title + description plain text. Output: masked findings only.
const RULES = [
  { id: 'private-key', label: 'Private key block', severity: 50,
    re: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/g,
    fix: 'Remove the key from the issue, rotate it, and store it in a secret manager.' },
  { id: 'aws-access-key', label: 'AWS access key ID', severity: 40,
    re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
    fix: 'Deactivate this key in IAM and issue a new one; never paste keys into issues.' },
  { id: 'github-token', label: 'GitHub token', severity: 40,
    re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{22,}\b/g,
    fix: 'Revoke the token in GitHub settings and create a scoped replacement.' },
  { id: 'jwt', label: 'JWT / bearer token', severity: 30,
    re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}\b/g,
    fix: 'Invalidate the session/token; share only redacted headers in issues.' },
  { id: 'bearer', label: 'Authorization bearer value', severity: 30,
    re: /\bBearer\s+[A-Za-z0-9._~+/=-]{16,}/g,
    fix: 'Rotate the credential and redact Authorization headers before sharing.' },
  { id: 'password-assignment', label: 'Password in plain text', severity: 35,
    re: /\b(?:password|passwd|pwd)\s*[:=]\s*\S+/gi,
    fix: 'Change this password now; use a password manager / secret manager instead.' },
  { id: 'api-key-assignment', label: 'API key / secret assignment', severity: 35,
    re: /\b(?:api[_-]?key|secret|access[_-]?token|client[_-]?secret)\s*[:=]\s*["']?[A-Za-z0-9._~+/=-]{12,}/gi,
    fix: 'Rotate the secret and move it to a secret manager; reference it by name only.' },
  { id: 'internal-url', label: 'Internal / staging URL', severity: 15,
    re: /\bhttps?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|[a-z0-9-]+\.(?:internal|local|staging|dev)\b[^\s)]*|[a-z0-9-]*(?:staging|internal)[a-z0-9-]*\.[a-z0-9.-]+[^\s)]*)/gi,
    fix: 'Replace with a public-safe description; internal hostnames leak network layout.' },
  { id: 'email', label: 'Email address (personal data)', severity: 10,
    re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    fix: 'Check whether this personal data needs to be in the issue at all.' },
  { id: 'phone', label: 'Phone number (personal data)', severity: 10,
    re: /(?:\+62|62|0)8\d{7,12}\b/g,
    fix: 'Remove personal phone numbers from issues; use team contact channels.' },
];

export function mask(value) {
  const v = String(value);
  if (v.length <= 8) return v.slice(0, 2) + '***';
  return v.slice(0, 4) + '…' + v.slice(-2) + ` (${v.length} chars)`;
}

export function scan(text) {
  const input = String(text || '');
  const findings = [];
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m;
    while ((m = rule.re.exec(input)) !== null) {
      findings.push({ rule: rule.id, label: rule.label, severity: rule.severity,
        masked: mask(m[0]), fix: rule.fix });
      if (m.index === rule.re.lastIndex) rule.re.lastIndex++;
    }
  }
  const score = Math.min(100, findings.reduce((s, f) => s + f.severity, 0));
  const level = score >= 60 ? 'critical' : score >= 35 ? 'high'
    : score >= 15 ? 'medium' : score > 0 ? 'low' : 'clean';
  return { score, level, findings };
}

export function safeSummary(result) {
  if (!result.findings.length) return 'LeakGuard: no leaks detected in this issue. Score 0/100.';
  const lines = result.findings.map(f => `- ${f.label}: ${f.masked} — ${f.fix}`);
  return `LeakGuard risk score: ${result.score}/100 (${result.level}). ` +
    `${result.findings.length} finding(s), values masked:\n` + lines.join('\n');
}
