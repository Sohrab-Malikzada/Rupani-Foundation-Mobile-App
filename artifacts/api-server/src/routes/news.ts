import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { newsTable } from "@workspace/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const { type, limit = "20", offset = "0" } = req.query as Record<string, string>;
  const lim = parseInt(limit);
  const off = parseInt(offset);

  const conditions = type ? [eq(newsTable.type, type)] : [];

  const items = await db
    .select()
    .from(newsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(newsTable.publishedAt))
    .limit(lim)
    .offset(off);

  const countResult = await db
    .select({ count: sql<number>`cast(count(*) as integer)` })
    .from(newsTable)
    .where(conditions.length ? and(...conditions) : undefined);

  res.json({ items, total: countResult[0]?.count ?? 0 });
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [item] = await db.select().from(newsTable).where(eq(newsTable.id, id));
  if (!item) return res.status(404).json({ error: "Not found" });
  res.json(item);
});

export default router;
