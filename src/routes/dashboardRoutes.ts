import { Router } from "express";
import { getDashboardOverview, getLast7DaysRequests, getRecentActivities, getRequestsChart, getStatusBreakdown } from "../controllers/dashOverViewController.js";
import { AuthMiddleware } from "../middleware/AuthMiddleware.js";
import { getCustomerTable } from "../controllers/customerController.js";

const router=Router();

router.get("/over-view",AuthMiddleware,getDashboardOverview);
router.get("/request-charts",AuthMiddleware,getRequestsChart);
router.get("/status-breakdown",AuthMiddleware,getStatusBreakdown);
router.get("/last-seven-days-requests",AuthMiddleware,getLast7DaysRequests);
router.get("/recent-activities",AuthMiddleware,getRecentActivities);
router.get("/customer-overview",AuthMiddleware,getCustomerTable);

export default router;