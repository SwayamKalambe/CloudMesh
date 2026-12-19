import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import resolveAwsAccount from "../middleware/awsAccount.middleware.js";
import {
    getBucketMetrics,
    getInstanceMetrics
} from "../controllers/cloudWatch.controller.js";

const router = express.Router();

router.use(authenticate, resolveAwsAccount);

router.get("/ec2/instances/:instanceId/metrics", getInstanceMetrics);
router.get("/s3/buckets/:bucketName/metrics", getBucketMetrics);

export default router;
