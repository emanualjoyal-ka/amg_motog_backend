import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import requestRoutes from "./routes/requestRoutes.js"
import contactRoutes from "./routes/contactRoutes.js"
import authRoutes from "./routes/authRoutes.js"
import dashBoardRoutes from "./routes/dashboardRoutes.js"
import analyticsRoutes from "./routes/analyticsRoutes.js"
import profitsRoutes from "./routes/profitsRoutes.js"
import cookieParser from "cookie-parser";
import cors from "cors";


dotenv.config();

const app=express();
app.use(cors({ origin:process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const PORT=process.env.PORT || 3000;
const MONGO_URI=process.env.MONGO_URI;

if (!MONGO_URI) {
    console.log("❌ MONGO_URI is not defined in environment variables");
    process.exit(1);
}

mongoose.connect(MONGO_URI).then(()=>{
    console.log("✅ Connected to MONGODB");
}).catch((err)=>{
    console.log("❌ MONGODB failed to connect",err);
    process.exit(1);
})

app.listen(PORT,()=>{
    console.log(`✅ Server is running on http://localhost:${PORT}`)
    
})

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});
app.use("/api/requests",requestRoutes);
app.use("/api/contacts",contactRoutes);
app.use("/api/auth",authRoutes);
app.use("/api/dashboard",dashBoardRoutes);
app.use("/api/analytics/",analyticsRoutes);
app.use("/api/profits",profitsRoutes)


