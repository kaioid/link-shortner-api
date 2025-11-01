import { Request, Response } from "express";
import Link from "../models/Link";
import Click from "../models/Click";
import mongoose from "mongoose";

export async function getStats(req: Request, res: Response) {
  const { code } = req.params;
  const link = await Link.findOne({ code });
  if (!link) return res.status(404).json({ error: "Link not found" });

  // basic totals
  const totalClicks = link.clickCount;

  // aggregation: clicks by country (top 10)
  const geoAgg = await Click.aggregate([
    { $match: { code } },
    { $group: { _id: "$country", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);

  // daily clicks last 30 days
  const since = new Date();
  since.setDate(since.getDate() - 29);
  const daily = await Click.aggregate([
    { $match: { code, ts: { $gte: since } } },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$ts" }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // top referrers
  const refs = await Click.aggregate([
    { $match: { code, referrer: { $exists: true, $ne: null } } },
    { $group: { _id: "$referrer", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);

  return res.json({
    code,
    longUrl: link.longUrl,
    createdAt: link.createdAt,
    expireAt: link.expireAt,
    clickCount: totalClicks,
    countries: geoAgg,
    daily,
    referrers: refs
  });
}
