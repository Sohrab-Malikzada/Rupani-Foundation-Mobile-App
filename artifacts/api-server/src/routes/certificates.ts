import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { certificatesTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.post("/verify", async (req, res) => {
  const { certificateId } = req.body;
  if (!certificateId) return res.status(400).json({ error: "certificateId required" });

  const [cert] = await db
    .select()
    .from(certificatesTable)
    .where(eq(certificatesTable.certificateId, certificateId));

  if (!cert) {
    return res.json({ found: false, certificate: null });
  }
  res.json({ found: true, certificate: cert });
});

router.get("/", async (req, res) => {
  const certs = await db.select().from(certificatesTable).orderBy(desc(certificatesTable.createdAt));
  res.json(certs);
});

router.post("/", async (req, res) => {
  const { studentName, courseName, completionDate, isVerified } = req.body;
  const year = new Date().getFullYear();
  const nameSlug = (studentName || "STUDENT").toUpperCase().replace(/\s+/g, "-").slice(0, 12);
  const seq = String(Math.floor(Math.random() * 999) + 1).padStart(3, "0");
  const certId = `RF-${year}-${seq}-${nameSlug}`;

  const [cert] = await db
    .insert(certificatesTable)
    .values({ studentName, courseName, completionDate, isVerified: isVerified ?? true, certificateId: certId })
    .returning();
  res.status(201).json(cert);
});

export default router;
