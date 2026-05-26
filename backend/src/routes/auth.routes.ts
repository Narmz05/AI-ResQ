import { Router } from "express";
import { pool } from "../config/database";
import axios from "axios";
import jwt from "jsonwebtoken";

const router = Router();

const generateToken = (userId: string | number): string => {
    const secret = process.env.JWT_SECRET || "resq_dev_secret";
    return jwt.sign({ userId }, secret, { expiresIn: "7d" });
};

// ✅ SIGNUP
router.post("/signup", async (req, res) => {
    const { name, email, password, phone } = req.body;

    try {
        const result = await pool.query(
            "INSERT INTO users (name, email, password, phone) VALUES ($1,$2,$3,$4) RETURNING *",
            [name, email, password, phone]
        );

        res.json({
            message: "User created",
            user: result.rows[0],
        });
    } catch (err: any) {
        if (err.code === "23505") {
            return res.status(400).json({ error: "Email already exists" });
        }
        res.status(500).json({ error: "Signup failed" });
    }
});

// ✅ LOGIN
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await pool.query(
            "SELECT * FROM users WHERE email=$1",
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({ error: "User not found" });
        }

        const user = result.rows[0];

        if (user.password !== password) {
            return res.status(400).json({ error: "Invalid password" });
        }

        res.json({
            message: "Login successful",
            user,
        });
    } catch (err) {
        res.status(500).json({ error: "Login failed" });
    }
});

// ✅ SEND OTP (mock for now)
router.post("/send-otp", async (req, res) => {
    const phone = req.body.phone || req.body.mobile;
    console.log(`[Auth] Sending OTP to ${phone}`);
    res.json({
        message: "OTP sent (mock)",
        otp: "123456", // for testing
    });
});

// ✅ VERIFY OTP (mock)
router.post("/verify-otp", async (req, res) => {
    const { otp, code } = req.body;
    const verifyCode = otp || code;

    if (verifyCode === "123456") {
        return res.json({ message: "OTP verified", success: true });
    }

    res.status(400).json({ error: "Invalid OTP", success: false });
});

router.post("/google/mobile", async (req, res) => {
    const { code, redirectUri } = req.body;

    if (!code || !redirectUri) {
        return res.status(400).json({ error: "Google code and redirectUri are required" });
    }

    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        return res.status(500).json({ error: "Google OAuth is not configured on the backend" });
    }

    try {
        const tokenRes = await axios.post("https://oauth2.googleapis.com/token", {
            code,
            client_id: process.env.GOOGLE_CLIENT_ID,
            client_secret: process.env.GOOGLE_CLIENT_SECRET,
            redirect_uri: redirectUri,
            grant_type: "authorization_code",
        });

        const profileRes = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${tokenRes.data.access_token}` },
        });

        const profile = profileRes.data;
        const email = profile.email;
        const name = profile.name || email;

        if (!email) return res.status(400).json({ error: "Google account did not return an email" });

        let userResult = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
        if (userResult.rows.length === 0) {
            userResult = await pool.query(
                "INSERT INTO users (name, email, password, phone, is_verified) VALUES ($1,$2,$3,$4,$5) RETURNING *",
                [name, email, `google:${profile.sub}`, `google:${profile.sub}`, true]
            );
        }

        const user = userResult.rows[0];
        res.json({
            message: "Google login successful",
            token: generateToken(user.id),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
            },
        });
    } catch (err: any) {
        console.error("[Auth] Google login failed:", err.response?.data || err.message);
        res.status(500).json({ error: "Google login failed" });
    }
});

export default router;
