import { createHash, randomInt } from 'node:crypto';

const ALLOWED_DOMAIN = '@ecole-ipssi.net';
const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

interface PendingVerification {
  email: string;
  codeHash: string;
  expiresAt: number;
  sentAt: number;
  attempts: number;
}

// clé : `${guildId}:${userId}`
const pending = new Map<string, PendingVerification>();

const hash = (code: string) => createHash('sha256').update(code).digest('hex');
const key = (guildId: string, userId: string) => `${guildId}:${userId}`;

export function isValidSchoolEmail(email: string) {
  return /^[a-z0-9._-]+@ecole-ipssi\.net$/i.test(email) && email.endsWith(ALLOWED_DOMAIN);
}

export function createCode(guildId: string, userId: string, email: string) {
  const k = key(guildId, userId);
  const existing = pending.get(k);

  if (existing && Date.now() - existing.sentAt < RESEND_COOLDOWN_MS) {
    const wait = Math.ceil((RESEND_COOLDOWN_MS - (Date.now() - existing.sentAt)) / 1000);
    return { ok: false as const, wait };
  }

  const code = randomInt(0, 1_000_000).toString().padStart(6, '0');

  pending.set(k, {
    email,
    codeHash: hash(code),
    expiresAt: Date.now() + CODE_TTL_MS,
    sentAt: Date.now(),
    attempts: 0,
  });

  return { ok: true as const, code };
}

export function checkCode(guildId: string, userId: string, input: string) {
  const k = key(guildId, userId);
  const entry = pending.get(k);

  if (!entry || entry.expiresAt < Date.now()) {
    pending.delete(k);
    return { ok: false as const, reason: 'expired' as const };
  }

  entry.attempts++;

  if (entry.attempts > MAX_ATTEMPTS) {
    pending.delete(k);
    return { ok: false as const, reason: 'too_many_attempts' as const };
  }

  if (entry.codeHash !== hash(input.trim())) {
    return { ok: false as const, reason: 'invalid' as const };
  }

  pending.delete(k);
  return { ok: true as const, email: entry.email };
}
