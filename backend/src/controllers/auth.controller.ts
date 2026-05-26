import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { pool } from "../config/database";
import { generateOTP, verifyOTP } from "../services/otp.service";

const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET || "resq_dev_secret";
  return jwt.sign({ userId }, secret, { expiresIn: "7d" });
};

// ✅ SIGNUP
export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ error: "Password must be at least 8 characters" });
      return;
    }

    // CHECK EXISTING USER
    const existing = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (existing.rows.length > 0) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    // INSERT USER
    const result = await pool.query(
      "INSERT INTO users (name, email, phone, password) VALUES ($1,$2,$3,$4) RETURNING *",
      [name, email, phone, password]
    );

    const user = result.rows[0];

    const token = generateToken(user.id);

    res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Server error during signup" });
  }
};

// ✅ LOGIN
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const result = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (result.rows.length === 0) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const user = result.rows[0];

    // SIMPLE PASSWORD CHECK (later you can hash)
    if (user.password !== password) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const token = generateToken(user.id);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Server error during login" });
  }
};

// ✅ SEND OTP
export const sendOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone } = req.body;

    if (!phone) {
      res.status(400).json({ error: "Phone number required" });
      return;
    }

    const otp = generateOTP(phone);

    res.json({
      message: "OTP sent",
      ...(process.env.NODE_ENV === "development" ? { otp } : {}),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to send OTP" });
  }
};

// ✅ VERIFY OTP
export const verifyOTPHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { phone, code } = req.body;

    if (!phone || !code) {
      res.status(400).json({ error: "Phone & OTP required" });
      return;
    }

    const isValid = verifyOTP(phone, code);

    if (!isValid) {
      res.status(400).json({ error: "Invalid OTP" });
      return;
    }

    // UPDATE USER VERIFIED
    await pool.query(
      "UPDATE users SET is_verified=true WHERE phone=$1",
      [phone]
    );

    res.json({
      message: "Phone verified successfully",
      verified: true,
    });
  } catch (error) {
    res.status(500).json({ error: "OTP verification failed" });
  }
};