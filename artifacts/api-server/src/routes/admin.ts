import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { reviewsTable, newsTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/reviews", async (req, res) => {
  const reviews = await db.select().from(reviewsTable).orderBy(desc(reviewsTable.createdAt));
  res.json(reviews);
});

router.post("/reviews/:id/approve", async (req, res) => {
  const id = parseInt(req.params.id);
  const [review] = await db
    .update(reviewsTable)
    .set({ isApproved: true })
    .where(eq(reviewsTable.id, id))
    .returning();
  if (!review) return res.status(404).json({ error: "Not found" });
  res.json(review);
});

router.post("/news", async (req, res) => {
  const [item] = await db.insert(newsTable).values(req.body).returning();
  res.status(201).json(item);
});

export default router;
