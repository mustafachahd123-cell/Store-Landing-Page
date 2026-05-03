import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ordersRouter from "./orders";
import productsRouter from "./products";
import pagesRouter from "./pages";
import mediaRouter from "./media";
import settingsRouter from "./settings";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/orders", ordersRouter);
router.use("/products", productsRouter);
router.use("/pages", pagesRouter);
router.use("/media", mediaRouter);
router.use("/settings", settingsRouter);
router.use("/admin", adminRouter);

export default router;
