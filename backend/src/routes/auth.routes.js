import express from "express";

import authenticate from "../middleware/auth.middleware.js";

import {
    register,
    login,
    getCurrentUser
} from "../controllers/auth.controller.js";

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected route
router.get("/", authenticate, getCurrentUser);

export default router;
