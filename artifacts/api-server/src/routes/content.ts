import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  programsTable,
  statsTable,
  teamMembersTable,
  partnersTable,
  locationsTable,
} from "@workspace/db/schema";
import { asc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/programs", async (req, res) => {
  const programs = await db.select().from(programsTable).orderBy(asc(programsTable.orderIndex));
  res.json(programs);
});

router.get("/stats", async (req, res) => {
  const stats = await db.select().from(statsTable).orderBy(asc(statsTable.orderIndex));
  res.json(stats);
});

router.get("/team", async (req, res) => {
  const team = await db.select().from(teamMembersTable).orderBy(asc(teamMembersTable.orderIndex));
  res.json(team);
});

router.get("/partners", async (req, res) => {
  const partners = await db.select().from(partnersTable).orderBy(asc(partnersTable.orderIndex));
  res.json(partners);
});

router.get("/locations", async (req, res) => {
  const locations = await db.select().from(locationsTable);
  res.json(locations);
});

export default router;
