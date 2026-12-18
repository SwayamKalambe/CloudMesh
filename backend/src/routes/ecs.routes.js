import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import { getResources } from "../controllers/ecs.controller.js";

const router = express.Router();
router.use(authenticate);
router.get("/resources", getResources);

export default router;
