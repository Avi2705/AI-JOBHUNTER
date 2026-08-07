import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyEmployer = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new ApiError(401, "Unauthorized request");
    if (req.user.role !== "employer")
      throw new ApiError(403, "Forbidden: Employer access only");
    next();
  }
);
