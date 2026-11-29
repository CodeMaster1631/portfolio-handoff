import { createHash, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { z } from "zod";
import { contactTurnstileAction } from "./contact-fields";

const windowMs = 10 * 60 * 1000;
const maxSubmissions = 3;

// Use Redis time and update the window atomically across server instances.
const recordSubmission = `
  local clock = redis.call("TIME")
  local now = clock[1] * 1000 + math.floor(clock[2] / 1000)
  local window = tonumber(ARGV[1])
  redis.call("ZREMRANGEBYSCORE", KEYS[1], "-inf", now - window)
  if redis.call("ZCARD", KEYS[1]) >= tonumber(ARGV[2]) then
    local oldest = redis.call("ZRANGE", KEYS[1], 0, 0, "WITHSCORES")
    return tonumber(oldest[2]) + window - now
  end
  redis.call("ZADD", KEYS[1], now, ARGV[3])
  redis.call("PEXPIRE", KEYS[1], window)
  return 0
`;

const testSecrets = new Set([
  "1x0000000000000000000000000000000AA",
  "2x0000000000000000000000000000000AA",
  "3x0000000000000000000000000000000AA",
]);
const testSiteKeys = new Set([
  "1x00000000000000000000AA",
  "2x00000000000000000000AB",
  "3x00000000000000000000FF",
  "1x00000000000000000000BB",
  "2x00000000000000000000BB",
]);

export function getContactProtectionConfig() {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim();
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  const hostnames = (process.env.TURNSTILE_HOSTNAMES ?? "").split(",")
    .map((hostname) => hostname.trim().toLowerCase()).filter(Boolean);
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!siteKey || !secretKey || !redisUrl || !redisToken || !z.url({ protocol: /^https$/ }).safeParse(redisUrl).success) {
    return null;
  }

  const testSecret = testSecrets.has(secretKey);
  const localTest = process.env.NODE_ENV === "development" && !process.env.VERCEL && testSecret;
  if (!localTest && (testSecret || testSiteKeys.has(siteKey) || !hostnames.length)) return null;

  return { siteKey, secretKey, hostnames, redisUrl, redisToken, localTest };
}

type ContactProtectionConfig = NonNullable<ReturnType<typeof getContactProtectionConfig>>;

export function contactClientIp(requestHeaders: Headers) {
  const header = process.env.VERCEL === "1"
    ? "x-vercel-forwarded-for"
    : process.env.CONTACT_CLIENT_IP_HEADER?.trim();
  const address = header ? requestHeaders.get(header)?.trim() : undefined;
  if (address && isIP(address) === 4) return address;
  if (address && isIP(address) === 6 && !address.includes("%")) {
    return new URL(`http://[${address}]`).hostname.slice(1, -1);
  }
  return !header && process.env.NODE_ENV === "development" ? "127.0.0.1" : null;
}

const siteverifyResponse = z.object({
  success: z.boolean(),
  hostname: z.string().optional(),
  action: z.string().optional(),
  "error-codes": z.array(z.string()).optional(),
});

async function requestSiteverify(body: URLSearchParams) {
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Contact verification unavailable");

  const verification = siteverifyResponse.parse(await response.json());
  return verification["error-codes"]?.includes("internal-error") ? null : verification;
}

const siteverifyErrorCodes = new Set([
  "missing-input-secret", "invalid-input-secret", "missing-input-response", "invalid-input-response",
  "bad-request", "timeout-or-duplicate",
]);

export async function verifyContactToken(config: ContactProtectionConfig, token: string) {
  // Siteverify can validate without remoteip. The trusted request IP is still used for rate limiting.
  const body = new URLSearchParams({ secret: config.secretKey, response: token, idempotency_key: randomUUID() });
  const firstAttempt = await requestSiteverify(body).catch(() => null);
  const verification = firstAttempt ?? await requestSiteverify(body);
  if (!verification) throw new Error("Contact verification unavailable");

  if (!verification.success) {
    const codes = verification["error-codes"]?.filter((code) => siteverifyErrorCodes.has(code)) ?? [];
    console.warn("Contact Siteverify rejected the token", { codes });
    if (codes.includes("invalid-input-secret") || codes.includes("missing-input-secret") || codes.includes("bad-request")) {
      return "unavailable";
    }
    return codes.includes("timeout-or-duplicate") ? "expired" : "invalid";
  }
  if (config.localTest && verification.hostname === "example.com") return "verified";
  if (verification.action !== contactTurnstileAction) {
    console.warn("Contact Siteverify action mismatch");
    return "invalid";
  }
  if (!config.hostnames.includes(verification.hostname?.toLowerCase() ?? "")) {
    console.warn("Contact Siteverify hostname mismatch");
    return "invalid";
  }

  return "verified";
}

export async function contactRetryAfterMs(config: ContactProtectionConfig, address: string) {
  const ipHash = createHash("sha256").update(address).digest("hex");
  const response = await fetch(config.redisUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.redisToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      "EVAL", recordSubmission, 1, `portfolio:contact:${ipHash}`, windowMs, maxSubmissions, randomUUID(),
    ]),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Contact rate limiter unavailable");

  const data = z.object({ result: z.number().int().min(0).max(windowMs) }).parse(await response.json());
  return data.result;
}
