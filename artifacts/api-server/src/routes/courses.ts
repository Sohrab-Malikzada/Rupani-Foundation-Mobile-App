import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  coursesTable,
  modulesTable,
  lessonsTable,
  reviewsTable,
  faqTable,
} from "@workspace/db/schema";
import { eq, and, asc, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const { category } = req.query as Record<string, string>;
  const conditions = category ? [eq(coursesTable.category, category), eq(coursesTable.isPublished, true)] : [eq(coursesTable.isPublished, true)];
  const courses = await db
    .select()
    .from(coursesTable)
    .where(and(...conditions))
    .orderBy(desc(coursesTable.createdAt));
  res.json(courses);
});

router.post("/", async (req, res) => {
  const [course] = await db.insert(coursesTable).values(req.body).returning();
  res.status(201).json(course);
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
  if (!course) return res.status(404).json({ error: "Not found" });

  const modules = await db
    .select()
    .from(modulesTable)
    .where(eq(modulesTable.courseId, id))
    .orderBy(asc(modulesTable.orderIndex));

  const modulesWithLessons = await Promise.all(
    modules.map(async (mod) => {
      const lessons = await db
        .select()
        .from(lessonsTable)
        .where(eq(lessonsTable.moduleId, mod.id))
        .orderBy(asc(lessonsTable.orderIndex));
      return { ...mod, lessons };
    })
  );

  const reviews = await db
    .select()
    .from(reviewsTable)
    .where(and(eq(reviewsTable.courseId, id), eq(reviewsTable.isApproved, true)))
    .orderBy(desc(reviewsTable.createdAt));

  const faq = await db
    .select()
    .from(faqTable)
    .where(eq(faqTable.courseId, id))
    .orderBy(asc(faqTable.orderIndex));

  res.json({ ...course, curriculum: modulesWithLessons, reviews, faq });
});

router.put("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [course] = await db.update(coursesTable).set(req.body).where(eq(coursesTable.id, id)).returning();
  if (!course) return res.status(404).json({ error: "Not found" });
  res.json(course);
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(coursesTable).where(eq(coursesTable.id, id));
  res.status(204).send();
});

router.get("/:id/curriculum", async (req, res) => {
  const courseId = parseInt(req.params.id);
  const modules = await db
    .select()
    .from(modulesTable)
    .where(eq(modulesTable.courseId, courseId))
    .orderBy(asc(modulesTable.orderIndex));

  const modulesWithLessons = await Promise.all(
    modules.map(async (mod) => {
      const lessons = await db
        .select()
        .from(lessonsTable)
        .where(eq(lessonsTable.moduleId, mod.id))
        .orderBy(asc(lessonsTable.orderIndex));
      return { ...mod, lessons };
    })
  );
  res.json(modulesWithLessons);
});

router.post("/:id/curriculum", async (req, res) => {
  const courseId = parseInt(req.params.id);
  const [module] = await db
    .insert(modulesTable)
    .values({ ...req.body, courseId })
    .returning();
  res.status(201).json({ ...module, lessons: [] });
});

router.post("/:courseId/curriculum/:moduleId/lessons", async (req, res) => {
  const moduleId = parseInt(req.params.moduleId);
  const [lesson] = await db
    .insert(lessonsTable)
    .values({ ...req.body, moduleId })
    .returning();
  res.status(201).json(lesson);
});

router.get("/:id/reviews", async (req, res) => {
  const courseId = parseInt(req.params.id);
  const reviews = await db
    .select()
    .from(reviewsTable)
    .where(and(eq(reviewsTable.courseId, courseId), eq(reviewsTable.isApproved, true)))
    .orderBy(desc(reviewsTable.createdAt));
  res.json(reviews);
});

router.post("/:id/reviews", async (req, res) => {
  const courseId = parseInt(req.params.id);
  const [review] = await db
    .insert(reviewsTable)
    .values({ ...req.body, courseId, isApproved: false })
    .returning();
  res.status(201).json(review);
});

router.get("/:id/faq", async (req, res) => {
  const courseId = parseInt(req.params.id);
  const faq = await db
    .select()
    .from(faqTable)
    .where(eq(faqTable.courseId, courseId))
    .orderBy(asc(faqTable.orderIndex));
  res.json(faq);
});

router.post("/:id/faq", async (req, res) => {
  const courseId = parseInt(req.params.id);
  const [item] = await db
    .insert(faqTable)
    .values({ ...req.body, courseId })
    .returning();
  res.status(201).json(item);
});

export default router;
