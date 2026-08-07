import { Router } from "express";
import {
  getAllUsers, deleteUser, createUser,
  createCompany, getAllJobs, deleteJob, getStats, resetAiLimits,
} from "../controllers/admin.controller.js";
import { triggerSync, getSyncStats } from "../controllers/sync.controller.js";
import { getOAuthSettings, updateOAuthSettings } from "../controllers/oauth.controller.js";
import { verifyJWT }   from "../middlewares/auth.middleware.js";
import { verifyAdmin } from "../middlewares/verifyAdmin.middleware.js";
import { validate }    from "../middlewares/validate.middleware.js";
import {
  createAdminUserSchema,
  createAdminCompanySchema,
  oauthSettingsSchema,
} from "../validation/schemas.js";

const router = Router();

router.use(verifyJWT, verifyAdmin);

router.route("/stats").get(getStats);
router.route("/reset-ai-limits").post(resetAiLimits);
router.route("/users").get(getAllUsers).post(validate(createAdminUserSchema), createUser);
router.route("/users/:id").delete(deleteUser);
router.route("/companies").post(validate(createAdminCompanySchema), createCompany);
router.route("/jobs").get(getAllJobs);
router.route("/jobs/:id").delete(deleteJob);
router.route("/sync/trigger").post(triggerSync);
router.route("/sync/stats").get(getSyncStats);

// OAuth provider toggle
router.route("/oauth-settings")
  .get(getOAuthSettings)
  .patch(validate(oauthSettingsSchema), updateOAuthSettings);

export default router;
