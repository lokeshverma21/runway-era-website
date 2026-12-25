import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import validator from "validator";
import jwt from "jsonwebtoken";


const createToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
};


const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
        throw new ApiError(400, "All fields are required");
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!validator.isEmail(normalizedEmail)) {
        throw new ApiError(400, "Please enter a valid email!");
    }

    const userExists = await User.findOne({ email: normalizedEmail });

    if (!userExists) {
        throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordValid = await userExists.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email or password");
    }

    const token = createToken(userExists._id);

    res.status(200).json(
        new ApiResponse(200, token, "Login successful!!")
    );
});


const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body || {};

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !name.trim() ||
        !email.trim() ||
        !password
    ) {
        throw new ApiError(400, "All fields are required!");
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!validator.isEmail(normalizedEmail)) {
        throw new ApiError(400, "Please enter a valid email!");
    }

    if (password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters long!");
    }

    const userExists = await User.findOne({ email: normalizedEmail });

    if (userExists) {
        throw new ApiError(409, "User with this email already exists!");
    }

    // Ignore any client-provided role and always assign the default customer role
    const newUser = new User({
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: "user"
    });

    const user = await newUser.save();

    const token = createToken(user._id);

    res.status(201).json(
        new ApiResponse(201, token, "User registered successfully!!")
    );
});


const adminLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
        throw new ApiError(400, "Email and password are required!");
    }

    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
        throw new ApiError(500, "Admin authentication is not configured!");
    }

    if (email.trim() === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
        const token = jwt.sign(
            { sub: "admin", role: "admin" },
            process.env.JWT_SECRET,
            { expiresIn: process.env.ADMIN_JWT_EXPIRES_IN || "1d" }
        );
        return res.status(200).json(
            new ApiResponse(200, token, "Admin logged in successfully!!")
        );
    }

    throw new ApiError(401, "Invalid admin credentials!");
});


export {
    loginUser,
    registerUser,
    adminLogin
}