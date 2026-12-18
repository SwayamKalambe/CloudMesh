
import express from "express";

import authenticate from "../middleware/auth.middleware.js";

import {
    create,
    getAll,
    getById,
    remove
} from "../controllers/cloudAccount.controller.js";

const router = express.Router();

// All cloud account routes require authentication
router.use(authenticate);

// Create cloud account
router.post("/", create);

// Get all cloud accounts
router.get("/", getAll);

// Get cloud account by ID
router.get("/:id", getById);

// Delete cloud account
router.delete("/:id", remove);

export default router;
