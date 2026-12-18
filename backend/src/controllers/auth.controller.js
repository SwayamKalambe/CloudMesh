
import {
    registerUser,
    loginUser
} from "../services/auth.service.js";

// Register
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate input
        if (
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 50 ||
            typeof email !== "string" ||
            !/^\S+@\S+\.\S+$/.test(email.trim()) ||
            typeof password !== "string" ||
            password.length < 8
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid name, email and password of at least 8 characters"
            });
        }

        const user = await registerUser({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: { user }
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Internal server error"
        });
    }
};

// Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (
            typeof email !== "string" ||
            !/^\S+@\S+\.\S+$/.test(email.trim()) ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email and password"
            });
        }

        const result = await loginUser({
            email: email.trim().toLowerCase(),
            password
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Internal server error"
        });
    }
};

// Get current authenticated user
const getCurrentUser = async (req, res) => {
    return res.status(200).json({
        success: true,
        message: "User profile fetched successfully",
        data: {
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            }
        }
    });
};

export {
    register,
    login,
    getCurrentUser
};
