import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { User } from "../models/user.model.js";
import { Brand } from "../models/brand.model.js";
import type {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator.js";

import {
  AUTH_COOKIE_NAME,
  generateAuthToken,
  getAuthCookieOptions,
} from "../utils/auth.utils.js";

function safeUserResponse(user: {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
}) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export const register: RequestHandler = async (req, res, next) => {
  // start session for transaction
  const session = await mongoose.startSession();

  try {
    const { name, email, password, role } = req.body as RegisterInput;
    const passwordHash = await bcrypt.hash(password, 12);

    let createdUser: InstanceType<typeof User> | undefined;

    await session.withTransaction(async () => {
      const existingUser = await User.findOne({ email }).session(session);
      if (existingUser) {
        throw new Error("EMAIL_ALREADY_REGISTERED");
      }

      const [user] = await User.create(
        [
          {
            name,
            email,
            passwordHash,
            role,
          },
        ],
        { session },
      );

      if (!user) {
        throw new Error("USER_CREATION_FAILED");
      }

      createdUser = user;

      if (role === "brand") {
        const baseSlug =
          name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || "brand";

        await Brand.create(
          [
            {
              userId: user._id,
              name,
              slug: `${baseSlug}-${user._id.toString().slice(-6)}`,
            },
          ],
          { session },
        );
      }
    });

    if (!createdUser) {
      throw new Error("USER_CREATION_FAILED");
    }

    const token = generateAuthToken({
      sub: createdUser._id.toString(),
      role: createdUser.role,
    });

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user: safeUserResponse(createdUser),
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "EMAIL_ALREADY_REGISTERED"
    ) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
      return;
    }

    next(error);
  } finally {
    await session.endSession();
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body as LoginInput;

    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const token = generateAuthToken({
      sub: user._id.toString(),
      role: user.role,
    });

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: safeUserResponse(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout: RequestHandler = (_req, res) => {
  const cookieOptions = getAuthCookieOptions();

  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: cookieOptions.path,
  });

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const getCurrentUser: RequestHandler = (req, res) => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: {
      user: safeUserResponse(req.user),
    },
  });
};
