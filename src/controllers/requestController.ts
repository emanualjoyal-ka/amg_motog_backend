import { Request, Response } from "express";
import requestSchema from "../models/requestSchema.js";
import sendNotification from "../middleware/nodemailerConfig/requestNotify.js";
import cloudinary from "../middleware/cloudinaryConfig/cloudinaryConfig.js";
import {v4 as uuidv4} from "uuid";
import { sendTelegramNotification } from "../utility/telegram.js";


export const CreateRequest=async (req:Request,res:Response)=>{
    try {
        const {fullName,phone,bikeBrand,bikeModel,year,partName,condition,address,description}=req.body;
          
        
        
        const imageUrl=req.file?.path;
        const imageId=req.file?.filename;
        
        if(!fullName || !phone || !bikeBrand || !bikeModel || !partName || !address){
            return res.status(400).json({success:false,error:"All fields are required"});
        }

        const orderId="AMG-"+uuidv4().slice(0,8).toUpperCase()
        
        const request=await requestSchema.create({
            fullName:fullName,
            phone:phone,
            bikeBrand:bikeBrand,
            bikeModel:bikeModel,
            year:year,
            partName:partName,
            condition:condition,
            address:address,
            description:description,
            image:imageUrl,
            imageId:imageId,
            orderId:orderId
        })

        sendNotification(request);
        sendTelegramNotification(request);

        res.status(201).json({success:true,data:request});    
        
    } catch (error) {
        res.status(500).json({success:false,error:"SERVER ERROR"})
    }
}


export const getAllRequests = async (_req: Request, res: Response) => {
  try {
    const requests = await requestSchema.find({}).sort({ createdAt: -1 });
    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        error: "No Requests found",
      });
    }
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, error: "SERVER ERROR" });
  }
};


export const getRequest=async (req:Request,res:Response)=>{
    try {
        const {id}=req.params;
        const request=await requestSchema.findById(id);
        if(!request){
            res.status(404).json({success:false,error:"Request not found"});
        }
        res.status(200).json({success:true,data:request})
    } catch (error) {
        res.status(500).json({success:false,error:"SERVER ERROR"});
    }
}


export const deleteRequest=async (req:Request,res:Response)=>{
    try {
        const {id}=req.params;
        const request=await requestSchema.findByIdAndDelete(id);
        if(!request){
            return res.status(404).json({success:false,error:"Request not found"})
        }
        if(request.imageId){
            await cloudinary.uploader.destroy(request.imageId);
        }
        return res.status(200).json({ success: true, message: "Request deleted successfully" });
    } catch (error) {
    res.status(500).json({ success: false, error: "SERVER ERROR" });
    }
}


export const trackOrder=async (req:Request,res:Response)=>{
    try {
        const {orderId}=req.params;

        const order=await requestSchema.findOne({orderId})

        if(!order){
            return res.status(404).json({success:false,error:"Order not found"})
        }

        res.status(200).json({success:true,data:order})

    } catch (error) {
        res.status(500).json({success:false,error:"SERVER ERROR"})
    }
}