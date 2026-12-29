import { sendContactEmail, validateContactPayload } from "./_contactHelper";

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => unknown;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const validation = validateContactPayload(req.body);
  if ("error" in validation) {
    return res.status(400).json({ error: validation.error });
  }

  const result = await sendContactEmail(validation.data);
  return res.status(result.status).json(result.body);
}
