// Client-side anti-bot / anti-spam guard for the enquiry form.
//
// These browser-side checks stop casual bots and copy-paste spam. The enquiry inbox
// (enquiry-backend/Code.gs) repeats every check on Google's side, because anything in the
// browser can be bypassed, and adds a flood limit and duplicate guard.

const STORE_KEY = "vyor_enquiry_guard_v1";

export const LIMITS = {
  /** Humans need at least this long to fill the form. Faster means a bot. */
  minFillMs: 3500,
  /** Minimum gap between two sends. */
  cooldownMs: 30_000,
  /** Maximum sends in the rolling window. */
  maxPerWindow: 3,
  windowMs: 60 * 60 * 1000,
  /** More links than this in the message is treated as spam. */
  maxLinks: 2,
};

interface GuardState {
  sends: number[]; // timestamps
  lastHash?: string;
}

function readState(): GuardState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { sends: [] };
    const parsed = JSON.parse(raw) as GuardState;
    return { sends: Array.isArray(parsed.sends) ? parsed.sends : [], lastHash: parsed.lastHash };
  } catch {
    return { sends: [] };
  }
}

function writeState(state: GuardState) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage blocked (private mode). The in-memory checks still apply.
  }
}

// Small, fast, non-cryptographic hash, used only to spot identical re-sends.
function hash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h + input.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Removes control characters, HTML tags and collapses whitespace. */
export function sanitize(value: string, maxLen = 1000): string {
  return value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F​-‏‪-‮]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim()
    .slice(0, maxLen);
}

const SPAM_PATTERNS = [
  /\b(viagra|cialis|casino|crypto\s*giveaway|forex\s*signal|bitcoin\s*double|loan\s*approved)\b/i,
  /\b(seo\s+services?\s+for\s+your\s+website|guest\s*post|backlinks?\s+package)\b/i,
  /(.)\1{9,}/, // aaaaaaaaaa
];

export interface GuardInput {
  honeypot: string;
  startedAt: number;
  fingerprint: string; // the combined message, for duplicate detection
  message: string;
}

export type GuardResult = { ok: true } | { ok: false; reason: string; silent?: boolean };

export function checkSubmission(input: GuardInput, now = Date.now()): GuardResult {
  // 1. Honeypot: a hidden field real visitors never see or fill.
  if (input.honeypot.trim() !== "") {
    return { ok: false, reason: "bot", silent: true };
  }

  // 2. Time trap: submitted impossibly fast.
  if (now - input.startedAt < LIMITS.minFillMs) {
    return { ok: false, reason: "Please take a moment to review your details, then send again." };
  }

  // 3. Content heuristics.
  const links = input.message.match(/(https?:\/\/|www\.)/gi)?.length ?? 0;
  if (links > LIMITS.maxLinks) {
    return { ok: false, reason: `Please include no more than ${LIMITS.maxLinks} links. You can share more once we're chatting.` };
  }
  if (SPAM_PATTERNS.some((p) => p.test(input.message))) {
    return { ok: false, reason: "Your message looks like spam. Please rephrase it or contact us on WhatsApp directly." };
  }

  // 4. Rate limit that survives page reloads.
  const state = readState();
  const recent = state.sends.filter((t) => now - t < LIMITS.windowMs);
  const last = recent[recent.length - 1];

  if (last && now - last < LIMITS.cooldownMs) {
    const wait = Math.ceil((LIMITS.cooldownMs - (now - last)) / 1000);
    return { ok: false, reason: `Please wait ${wait}s before sending another enquiry.` };
  }
  if (recent.length >= LIMITS.maxPerWindow) {
    return {
      ok: false,
      reason: "You've sent several enquiries in the last hour. We'll reply soon. For anything urgent, please call us.",
    };
  }

  // 5. Identical re-send.
  if (state.lastHash && state.lastHash === hash(input.fingerprint) && last && now - last < LIMITS.windowMs) {
    return { ok: false, reason: "This enquiry was already sent. Check your WhatsApp. We'll reply there." };
  }

  return { ok: true };
}

export function recordSubmission(fingerprint: string, now = Date.now()) {
  const state = readState();
  const recent = state.sends.filter((t) => now - t < LIMITS.windowMs);
  recent.push(now);
  writeState({ sends: recent, lastHash: hash(fingerprint) });
}
