import { Router } from "express";
import { getConditionPreference, getFunnelStatusData, getMonthlyGrowth, getTopBikeBrands, getTopRequestedParts } from "../controllers/analyticsController.js";
import { AuthMiddleware } from "../middleware/AuthMiddleware.js";

const router=Router();

router.get("/customer-drop-off",AuthMiddleware,getFunnelStatusData);
router.get("/top-bike",AuthMiddleware,getTopBikeBrands);
router.get("/top-parts",AuthMiddleware,getTopRequestedParts);
router.get("/condition-pref",AuthMiddleware,getConditionPreference);
router.get("/monthly-growth",AuthMiddleware,getMonthlyGrowth);

export default router;