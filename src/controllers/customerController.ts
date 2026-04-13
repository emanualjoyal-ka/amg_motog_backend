import { Request, Response } from "express";
import requestSchema from "../models/requestSchema.js";

export const getCustomerTable = async (req: Request, res: Response) => {
  try {
    const data = await requestSchema.aggregate([
      // 1. Group by customer (name + phone)
      {
        $group: {
          _id: {
            fullName: "$fullName",
            phone: "$phone",
          },
          totalRequests: { $sum: 1 },
          firstRequestDate: { $min: "$createdAt" },
          lastRequestDate: { $max: "$createdAt" },
        },
      },

      // 2. Sort by highest requests first
      {
        $sort: { totalRequests: -1 },
      },

      // 3. Format output
      {
        $project: {
          _id: 0,
          fullName: "$_id.fullName",
          phone: "$_id.phone",
          totalRequests: 1,
          firstRequestDate: 1,
          lastRequestDate: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "SERVER ERROR",
    });
  }
};