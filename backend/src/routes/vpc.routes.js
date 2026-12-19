import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import resolveAwsAccount from "../middleware/awsAccount.middleware.js";
import { getResources } from "../controllers/vpc.controller.js";

const router = express.Router();

router.use(authenticate, resolveAwsAccount);

router.get("/resources", getResources);

export default router;
