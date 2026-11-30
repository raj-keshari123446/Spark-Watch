import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendResponse } from "../utils/apiResponse.js";

// Verify Bearer JWT Token
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return sendResponse(res, 401, false, "User not found with this token");
      }

      next();
    } catch (error) {
      return sendResponse(res, 401, false, "Not authorized, token failed or expired");
    }
  }

  if (!token) {
    return sendResponse(res, 401, false, "Not authorized, no Bearer token provided");
  }
};

// Authorize specific roles (e.g. Admin, Facility Manager)
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendResponse(
        res,
        403,
        false,
        `User role '${req.user?.role || "Unknown"}' is not authorized to access this route`
      );
    }
    next();
  };
};
