
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

// Create application error
const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Register user
const registerUser = async ({ name, email, password }) => {
    const user = new User({
        name,
        email,
        password
    });

    try {
        await user.save();

    } catch (error) {
        if (error.code === 11000) {
            throw createError(
                "An account with this email already exists",
                409
            );
        }

        throw error;
    }

    const userData = user.toObject();
    delete userData.password;

    return userData;
};

// Login user
const loginUser = async ({ email, password }) => {
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        throw createError("Invalid email or password", 401);
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
        throw createError("Invalid email or password", 401);
    }

    if (!user.isActive) {
        throw createError("Your account is inactive", 403);
    }

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
        {
            sub: user._id.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
            algorithm: "HS256"
        }
    );

    const userData = user.toObject();
    delete userData.password;

    return {
        user: userData,
        token
    };
};

export {
    registerUser,
    loginUser
};
