
import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import resolveAwsAccount from "../middleware/awsAccount.middleware.js";
import { getInstances } from "../controllers/ec2.controller.js";

const router = express.Router();

router.use(authenticate, resolveAwsAccount);

// Get all EC2 instances
router.get("/instances", getInstances);

export default router;
