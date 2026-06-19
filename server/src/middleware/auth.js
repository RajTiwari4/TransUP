import { verifyToken } from "../utils/token.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Verifies JWT and attaches the user to req.user
export const protect = asyncHandler(async (req, res, next) => {
  let token;
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) token = header.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Not authorized — no token provided" });
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user || !user.active) {
      return res.status(401).json({ message: "Account not found or deactivated" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Not authorized — token invalid or expired" });
  }
});

// Role-Based Access Control. Usage: authorize("admin"), authorize("admin", "driver")
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: `Access denied — requires role: ${roles.join(" or ")}` });
    }
    next();
  };
