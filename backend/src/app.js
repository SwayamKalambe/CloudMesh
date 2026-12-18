import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import cloudAccountRoutes from "./routes/cloudAccount.routes.js";
import awsRoutes from "./routes/aws.routes.js";
import ec2Routes from "./routes/ec2.routes.js";

const app = express();

// Global middleware
app.use(cors());
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/cloud-accounts", cloudAccountRoutes);
app.use("/api/v1/aws", awsRoutes);
app.use("/api/v1/ec2", ec2Routes);



// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

export default app;