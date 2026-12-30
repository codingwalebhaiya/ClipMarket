import type { RequestHandler } from "express";
import { User } from "../models/user.model.js";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "../utils/auth.utils.js";

export const authenticate: RequestHandler = async (req, res, next) => {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const payload = verifyAuthToken(token);

    const user = await User.findById(payload.sub);

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "Invalid or inactive account",
      });
      return;
    }

    // Database role is authoritative, not the role in the JWT.
    req.user = user;

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired session",
    });
  }
};
