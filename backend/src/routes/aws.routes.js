import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import { verifyConnection } from "../controllers/aws.controller.js";

const router = express.Router();

router.use(authenticate);

router.get("/verify", verifyConnection);

export default router;
