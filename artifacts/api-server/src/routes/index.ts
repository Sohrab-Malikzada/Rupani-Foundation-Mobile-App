import { Router, type IRouter } from "express";
import healthRouter from "./health";
import contentRouter from "./content";
import newsRouter from "./news";
import coursesRouter from "./courses";
import certificatesRouter from "./certificates";
import contactRouter from "./contact";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/content", contentRouter);
router.use("/news", newsRouter);
router.use("/courses", coursesRouter);
router.use("/certificates", certificatesRouter);
router.use(contactRouter);
router.use("/admin", adminRouter);

export default router;
