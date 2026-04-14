import { Request, Response } from "express";
import requestSchema from "../models/requestSchema.js";


export const getProfitTopMetrics = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$price" },
          totalCost: { $sum: "$cost" },
          totalProfit: { $sum: "$profit" },
        },
      },
    ]);

    const result = data[0] || {
      totalRevenue: 0,
      totalCost: 0,
      totalProfit: 0,
    };

    const profitMargin =
      result.totalRevenue > 0
        ? (result.totalProfit / result.totalRevenue) * 100
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalRevenue: result.totalRevenue,
        totalCost: result.totalCost,
        totalProfit: result.totalProfit,
        profitMargin: Number(profitMargin.toFixed(2)),
      },
    });
  } catch (error) {
    console.error("Top Metrics Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch top metrics",
    });
  }
};


export const getRevenueOverTime = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$price" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const formatted = data.map((item) => ({
      month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      revenue: item.revenue,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error("Revenue Over Time Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch revenue over time",
    });
  }
};


export const getProfitOverTime = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          profit: { $sum: "$profit" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const formatted = data.map((item) => ({
      month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      profit: item.profit,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error("Profit Over Time Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch profit over time",
    });
  }
};


export const getRevenueVsCost = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$price" },
          cost: { $sum: "$cost" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const formatted = data.map((item) => ({
      month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      revenue: item.revenue,
      cost: item.cost,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error("Revenue vs Cost Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch revenue vs cost",
    });
  }
};


export const getTopProfitableParts = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: {$toLower:"$partName"},
          totalProfit: { $sum: "$profit" },
          count: { $sum: 1 }
        },
      },
      {
        $sort: { totalProfit: -1 },
      },
      {
        $limit: 10,
      },
    ]);

    const formatted = data.map((item) => ({
      part: item._id,
      profit: item.totalProfit,
      requests:item.count
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error("Top Profitable Parts Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch top profitable parts",
    });
  }
};