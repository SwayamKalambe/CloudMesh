import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import cloudAccountRoutes from "./routes/cloudAccount.routes.js";
import awsRoutes from "./routes/aws.routes.js";
import ec2Routes from "./routes/ec2.routes.js";
import s3Routes from "./routes/s3.routes.js";
import rdsRoutes from "./routes/rds.routes.js";
import cloudWatchRoutes from "./routes/cloudWatch.routes.js";
import vpcRoutes from "./routes/vpc.routes.js";
import lambdaRoutes from "./routes/lambda.routes.js";
import ecsRoutes from "./routes/ecs.routes.js";
import ebsRoutes from "./routes/ebs.routes.js";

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
app.use("/api/v1/s3", s3Routes);
app.use("/api/v1/rds", rdsRoutes);
app.use("/api/v1/cloudwatch", cloudWatchRoutes);
app.use("/api/v1/vpc", vpcRoutes);
app.use("/api/v1/lambda", lambdaRoutes);
app.use("/api/v1/ecs", ecsRoutes);
app.use("/api/v1/ebs", ebsRoutes);



// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

export default app;
