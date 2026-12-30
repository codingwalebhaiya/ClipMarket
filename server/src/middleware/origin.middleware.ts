import type { RequestHandler } from "express";

export const requireTrustedOrigin: RequestHandler = (req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    next();
    return;
  }

  const origin = req.get("origin");
  const trustedOrigin = process.env.CLIENT_ORIGIN;

  // Non-browser clients may not send Origin.
  // Browser requests with an Origin must match exactly.
  if (origin && origin !== trustedOrigin) {
    res.status(403).json({
      success: false,
      message: "Untrusted request origin",
    });
    return;
  }

  next();
};
