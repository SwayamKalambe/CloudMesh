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

const allowedOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

if (process.env.NODE_ENV !== "production") {
    allowedOrigins.push("http://localhost:5173", "http://127.0.0.1:5173", "http://65.0.105.140");
}

// Global middleware
app.use(cors({
    origin(origin, callback) {

        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(null, false);
    }
}));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// API routes
app.use("/auth", authRoutes);
app.use("/cloud-accounts", cloudAccountRoutes);
app.use("/aws", awsRoutes);
app.use("/ec2", ec2Routes);
app.use("/s3", s3Routes);
app.use("/rds", rdsRoutes);
app.use("/cloudwatch", cloudWatchRoutes);
app.use("/vpc", vpcRoutes);
app.use("/lambda", lambdaRoutes);
app.use("/ecs", ecsRoutes);
app.use("/ebs", ebsRoutes);



// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

export default app;
