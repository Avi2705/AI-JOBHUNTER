import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyAdmin = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new ApiError(401, "Unauthorized request");
    if (req.user.role !== "admin")
      throw new ApiError(403, "Forbidden: Admin access only");
    next();
  }
);
