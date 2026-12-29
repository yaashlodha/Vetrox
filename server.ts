import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from "dotenv";
import {
  checkRateLimit,
  getClientIp,
  sendContactEmail,
  validateContactPayload,
} from "./api/_contactHelper.js";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set("trust proxy", true);
  app.use(express.json({ limit: "32kb" }));

  // Handle malformed JSON payloads cleanly
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && typeof err === "object" && "status" in err && (err as { status?: number }).status === 400) {
      return res.status(400).json({ error: "Invalid JSON payload" });
    }
    return next(err);
  });

  // API routes
  app.post("/api/contact", async (req, res) => {
    const clientIp = getClientIp(req.headers, req.socket.remoteAddress);
    const rate = checkRateLimit(clientIp);
    if (!rate.allowed) {
      res.setHeader("Retry-After", String(rate.retryAfterSec ?? 60));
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
  });

  // Do not let unknown API routes fall through to SPA HTML
  app.all("/api/*", (_req, res) => {
    res.status(404).json({ error: "API route not found" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      if (req.path.startsWith("/media/") || req.path.startsWith("/assets/")) {
        return res.status(404).send("Not found");
      }
      return res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
