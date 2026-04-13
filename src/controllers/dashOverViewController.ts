import { Request, Response } from "express";
import requestSchema from "../models/requestSchema.js";


export const getDashboardOverview = async (_req:Request, res:Response) => {
  try {
    const now = new Date();

    // Start of today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Start of month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Counts
    const totalRequests = await requestSchema.countDocuments();

    const requestReceived=await requestSchema.countDocuments({
        status:"Request Received"
    });

    const deliveredOrders = await requestSchema.countDocuments({
      status: "Delivered",
    });

    const activeOrders = await requestSchema.countDocuments({
      status: { $nin: ["Delivered","Request Received"] },
    });

    const todayRequests = await requestSchema.countDocuments({
      createdAt: { $gte: startOfToday },
    });

    const monthRequests = await requestSchema.countDocuments({
      createdAt: { $gte: startOfMonth },
    });

    // Revenue
    const revenueData = await requestSchema.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$price" },
        },
      },
    ]);

    const revenue = revenueData[0]?.total || 0;

    // Conversion rate
    const conversionRate =
      totalRequests === 0
        ? 0
        : Number(((deliveredOrders / totalRequests) * 100).toFixed(2));

    return res.status(200).json({
      success: true,
      data: {
        totalRequests,
        requestReceived,
        activeOrders,
        deliveredOrders,
        todayRequests,
        monthRequests,
        conversionRate,
        revenue,
      },
    });
  } catch (error) {
    console.error("Dashboard Error:", error);
    return res.status(500).json({
      success: false,
      message: "SERVER ERROR",
    });
  }
};


export const getRequestsChart = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: {
            $dateToString: {
              format:"%Y-%m-%d",
              date: "$createdAt",
            },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    const formatted = data.map((item) => ({
      date: item._id,
      count: item.count,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error("Chart Error:", error);
    return res.status(500).json({
      success: false,
      message: "SERVER ERROR",
    });
  }
};


export const getStatusBreakdown = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: "$_id",
          count: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Status Breakdown Error:", error);

    return res.status(500).json({
      success: false,
      message: "SERVER ERROR",
    });
  }
};


export const getLast7DaysRequests = async (_req: Request, res: Response) => {
  try {
    const today = new Date();

    // Get date 7 days ago
    const last7Days = new Date();
    last7Days.setDate(today.getDate() - 6);
    last7Days.setHours(0, 0, 0, 0);

    const data = await requestSchema.aggregate([
      {
        $match: {
          createdAt: { $gte: last7Days }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // Fill missing days with 0
    const result: { date: string; count: number }[] = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);

      const formatted = d.toISOString().split("T")[0];

      const found = data.find(item => item._id === formatted);

      result.push({
        date: formatted,
        count: found ? found.count : 0
      });
    }

    // Reverse to get oldest → newest
    result.reverse();

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "SERVER ERROR"
    });
  }
};


export const getRecentActivities = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;

    const activities = await requestSchema.find()
      .sort({ createdAt: -1 }) // newest first
      .limit(limit)
      .select(
        "fullName phone bikeBrand bikeModel partName status price createdAt condition orderId"
      );

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};