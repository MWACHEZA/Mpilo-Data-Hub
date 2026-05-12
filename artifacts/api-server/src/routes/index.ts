import { Router, type IRouter } from "express";
import healthRouter from "./health";
import departmentsRouter from "./departments";
import surveysRouter from "./surveys";
import customerSurveysRouter from "./customer-surveys";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(departmentsRouter);
router.use(surveysRouter);
router.use(customerSurveysRouter);
router.use(authRouter);

export default router;
