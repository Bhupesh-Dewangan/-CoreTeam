import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import multer from "multer";
import connectDB from "./config/db.js";
import dotenv from "dotenv"

import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js"

// Routes
import authRoutes from "./Routes/authRoutes.js";
import employeeRoutes from "./Routes/employeeRoutes.js";
import profileRoutes from "./Routes/profileRoutes.js";
import attendanceRoutes from "./Routes/attendanceRoutes.js";
import leaveRoutes from "./Routes/leaveRoutes.js";
import payslipRoutes from "./Routes/payslipsRoutes.js";
import dashboardRoutes from "./Routes/dashboardRoutes.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(multer().none());

// Routes
app.get("/", (req, res) => {
    res.send("Server is running");
});

app.get("/api/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        service: "coreteam-server",
        timestamp: new Date().toISOString(),
    });
});

app.get("/api/health/db", async (_req, res) => {
    try {
        if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
            res.status(503).json({
                status: "error",
                db: "disconnected",
                timestamp: new Date().toISOString(),
            });
            return;
        }
        await mongoose.connection.db.admin().ping();
        res.status(200).json({
            status: "ok",
            db: "connected",
            timestamp: new Date().toISOString(),
        });
    } catch (err) {
        console.error("[DB Health Check Failed]", err.message);
        res.status(503).json({
            status: "error",
            db: "error",
            timestamp: new Date().toISOString(),
        });
    }
});
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leave", leaveRoutes);
app.use("/api/payslips", payslipRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use("/api/inngest", serve({ client: inngest, functions }));

await connectDB();
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});