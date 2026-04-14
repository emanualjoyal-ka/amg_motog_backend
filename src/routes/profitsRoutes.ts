import { Router } from "express";
import { getProfitOverTime, getProfitTopMetrics, getRevenueOverTime, getRevenueVsCost, getTopProfitableParts } from "../controllers/profitController.js";
import { AuthMiddleware } from "../middleware/AuthMiddleware.js";

const router=Router();

router.get("/top-metrics",AuthMiddleware,getProfitTopMetrics);
router.get("/revenue-over-time",AuthMiddleware,getRevenueOverTime);
router.get("/profit-over-time",AuthMiddleware,getProfitOverTime);
router.get("/revenue-cost",AuthMiddleware,getRevenueVsCost);
router.get("/profitable-parts",AuthMiddleware,getTopProfitableParts);

export default router;