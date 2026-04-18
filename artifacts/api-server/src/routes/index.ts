import { Router, type IRouter } from "express";
import healthRouter from "./health";
import subjectsRouter from "./subjects";
import resourcesRouter from "./resources";
import statsRouter from "./stats";
import storageRouter from "./storage";
import uploadsRouter from "./uploads";

const router: IRouter = Router();

router.use(healthRouter);
router.use(subjectsRouter);
router.use(resourcesRouter);
router.use(statsRouter);
router.use(storageRouter);
router.use(uploadsRouter);

export default router;
