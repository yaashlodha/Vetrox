import {
  checkRateLimit,
  getClientIp,
  sendContactEmail,
  validateContactPayload,
} from "./_contactHelper.js";

interface VercelRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => unknown;
  setHeader?: (name: string, value: string) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const clientIp = getClientIp(req.headers, req.socket?.remoteAddress);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    res.setHeader?.("Retry-After", String(rate.retryAfterSec ?? 60));
    return res.status(429).json({
      error: "Too many requests. Please wait a few minutes before trying again.",
    });
  }

  const validation = validateContactPayload(req.body);
  if ("honeypot" in validation) {
    return res.status(200).json({ status: "ok" });
  }
  if ("error" in validation) {
    return res.status(400).json({ error: validation.error });
  }

  const result = await sendContactEmail(validation.data);
  return res.status(result.status).json(result.body);
}
