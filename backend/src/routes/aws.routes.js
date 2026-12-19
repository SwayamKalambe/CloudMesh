import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import resolveAwsAccount from "../middleware/awsAccount.middleware.js";
import { verifyConnection, verifySourceConnection } from "../controllers/aws.controller.js";

const router = express.Router();

router.get("/source-identity", authenticate, verifySourceConnection);
router.use(authenticate, resolveAwsAccount);

router.get("/verify", verifyConnection);

export default router;
