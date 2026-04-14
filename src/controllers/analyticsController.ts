import { Request, Response } from "express";
import requestSchema from "../models/requestSchema.js";

const statusToStageMap: Record<string, string> = {
  "Request Received": "Received",
  "Searching Part": "Searching",
  "Price Confirmed": "Price Confirm",
  "Part Purchased": "Purchased",
  "Packed": "Fulfillment",
  "Shipped": "Fulfillment",
  "Delivered": "Delivered"
};

export const getFunnelStatusData = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    // Funnel structure
    const funnel = {
      "Received": 0,
      "Searching": 0,
      "Price Confirm": 0,
      "Purchased": 0,
      "Fulfillment": 0,
      "Delivered": 0
    };

    // Mapping logic
   data.forEach((item) => {
  const stage = statusToStageMap[item._id];

  if (stage) {
    funnel[stage as keyof typeof funnel] += item.count;
  }
});

    const formatted = Object.entries(funnel).map(([stage, value]) => ({
      stage,
      value
    }));

    return res.status(200).json({
      success: true,
      data: formatted
    });

  } catch (error) {
    console.error("Funnel Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch funnel data"
    });
  }
};


export const getTopBikeBrands = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: {$toLower:"$bikeBrand"},
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: 10,
      },
    ]);

    const formatted = data.map((item) => ({
      brand: item._id,
      requests: item.count,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error("Top Bike Brands Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch top bike brands",
    });
  }
};

export const getTopRequestedParts = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: {$toLower:"$partName"},
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: 10,
      },
    ]);

    const formatted = data.map((item) => ({
      part: item._id,
      requests: item.count,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error("Top Requested Parts Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch top requested parts",
    });
  }
};


export const getConditionPreference = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: "$condition",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    const formatted = data.map((item) => ({
      condition: item._id,
      requests: item.count,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error("Condition Preference Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch condition preference data",
    });
  }
};


export const getMonthlyGrowth = async (_req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          requests: { $sum: 1 },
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
      requests: item.requests,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error("Monthly Growth Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch monthly growth data",
    });
  }
};