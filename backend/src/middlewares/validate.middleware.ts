import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";

/**
 * Zod validation middleware factory.
 * Usage: router.post("/signup", validate(signupSchema), registerUser)
 *
 * Validates req.body against the schema.
 * On failure → 400 with all field errors listed.
 */
export const validate =
  (schema: ZodSchema) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (result.success) {
      req.body = result.data; // replace with coerced/stripped data
      next();
      return;
    }
    const errors = (result.error as ZodError).errors.map(
      (e) => `${e.path.join(".")}: ${e.message}`
    );
    next(new ApiError(400, errors.join(", "), errors));
  };
