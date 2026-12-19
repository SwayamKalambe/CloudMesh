import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import resolveAwsAccount from "../middleware/awsAccount.middleware.js";
import { getVolumes } from "../controllers/ebs.controller.js";

const router = express.Router();
router.use(authenticate, resolveAwsAccount);
router.get("/volumes", getVolumes);

export default router;
