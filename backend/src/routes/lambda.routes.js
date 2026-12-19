import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import resolveAwsAccount from "../middleware/awsAccount.middleware.js";
import { getFunctions } from "../controllers/lambda.controller.js";

const router = express.Router();
router.use(authenticate, resolveAwsAccount);
router.get("/functions", getFunctions);

export default router;
