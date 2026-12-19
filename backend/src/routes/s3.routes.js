import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import resolveAwsAccount from "../middleware/awsAccount.middleware.js";
import { getBuckets } from "../controllers/s3.controller.js";

const router = express.Router();

router.use(authenticate, resolveAwsAccount);

router.get("/buckets", getBuckets);

export default router;
