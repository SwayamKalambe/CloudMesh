import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import { getFunctions } from "../controllers/lambda.controller.js";

const router = express.Router();
router.use(authenticate);
router.get("/functions", getFunctions);

export default router;
