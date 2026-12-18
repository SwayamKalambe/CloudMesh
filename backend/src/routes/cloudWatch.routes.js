import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import { getInstanceMetrics } from "../controllers/cloudWatch.controller.js";

const router = express.Router();

router.use(authenticate);

router.get("/ec2/instances/:instanceId/metrics", getInstanceMetrics);

export default router;
