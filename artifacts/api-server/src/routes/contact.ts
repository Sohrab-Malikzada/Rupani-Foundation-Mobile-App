import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { contactsTable, donationsTable } from "@workspace/db/schema";

const router: IRouter = Router();

router.post("/contact", async (req, res) => {
  await db.insert(contactsTable).values(req.body);
  res.status(201).json({ success: true, message: "Your message has been received. We will get back to you soon." });
});

router.post("/donations", async (req, res) => {
  const [donation] = await db.insert(donationsTable).values(req.body).returning();
  res.status(201).json({ success: true, donationId: donation.id });
});

export default router;
