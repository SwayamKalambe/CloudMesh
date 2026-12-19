import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import resolveAwsAccount from "../middleware/awsAccount.middleware.js";
import { getInstances } from "../controllers/rds.controller.js";

const router = express.Router();

router.use(authenticate, resolveAwsAccount);

router.get("/instances", getInstances);

export default router;
