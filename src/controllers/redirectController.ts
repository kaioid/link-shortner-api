import { Request, Response } from "express";
import Link from "../models/Link";
import Click from "../models/Click";
import { lookup } from "../utils/geoIp";
import { parseUA } from "../services/uaParser";

function getIP(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"] as string | undefined;
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "";
}

export async function handleRedirect(req: Request, res: Response) {
  const { code } = req.params;
  const link = await Link.findOne({ code, isActive: true });

  if (!link) return res.status(404).send("Link not found");

  // check expiration
  if (link.expireAt && link.expireAt < new Date()) {
    return res.status(410).send("Link expired");
  }

  // check maxClicks
  if (link.maxClicks && link.clickCount >= link.maxClicks) {
    return res.status(410).send("Link reached max clicks");
  }

  // prepare click record
  const ip = getIP(req);
  const geo = lookup(ip);
  const ua = req.headers["user-agent"] || "";
  const uaInfo = parseUA(ua as string);

  const click = new Click({
    linkId: link._id,
    code: link.code,
    ip,
    country: geo?.country,
    region: geo?.region,
    city: geo?.city,
    ua,
    referrer: req.get("referer") || req.get("referrer") || undefined,
    isBot: false // can add bot detection later using UA or heuristics
  });

  // increment count (atomic)
  await Promise.all([
    click.save(),
    Link.updateOne({ _id: link._id }, { $inc: { clickCount: 1 } })
  ]);

  // preserve query params — append them to longUrl if any
  let target = link.longUrl;
  const incomingQuery = req.url.split("?")[1];
  if (incomingQuery) {
    // append preserving existing querystring on longUrl
    const separator = target.includes("?") ? "&" : "?";
    target = `${target}${separator}${incomingQuery}`;
  }

  return res.redirect(302, target);
}
