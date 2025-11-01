import { Request, Response } from "express";
import { createShortLink as createShortLinkService } from "../services/shortnerService";

const BASE = process.env.BASE_URL || "http://localhost:3000";

export async function createShortLink(req: Request, res: Response) {
  const { longUrl, customAlias, expireAt, maxClicks, title } = req.body;

  if (!longUrl) return res.status(400).json({ error: "longUrl required" });

  // validate URL
  try {
    new URL(longUrl);
  } catch (err) {
    return res.status(400).json({ error: "invalid url" });
  }

  try {
    const link = await createShortLinkService(longUrl, customAlias, {
      expireAt: expireAt ? new Date(expireAt) : undefined,
      maxClicks,
      title
    });
    return res.status(201).json({
      code: link.code,
      shortUrl: `${BASE}/${link.code}`,
      longUrl: link.longUrl,
      expireAt: link.expireAt
    });
  } catch (err: any) {
    if (err.message && err.message.includes("Custom code already in use")) {
      return res.status(409).json({ error: "custom alias already in use" });
    }
    return res.status(500).json({ error: err.message || "internal error" });
  }
}
