import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import { getBuckets } from "../controllers/s3.controller.js";

const router = express.Router();

router.use(authenticate);

router.get("/buckets", getBuckets);

export default router;
