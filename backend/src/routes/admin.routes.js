import { Router } from "express";
import {
  getAllUsers,
  deleteUser,
  createUser,
  createCompany,
  getAllJobs,
  deleteJob,
  getStats,
} from "../controllers/admin.controller.js";
import { triggerSync, getSyncStats } from "../controllers/sync.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { verifyAdmin } from "../middlewares/verifyAdmin.middleware.js";

const router = Router();

// All admin routes require authentication + admin role
router.use(verifyJWT, verifyAdmin);

// Stats
router.route("/stats").get(getStats);

// Users
router.route("/users").get(getAllUsers).post(createUser);
router.route("/users/:id").delete(deleteUser);

// Companies
router.route("/companies").post(createCompany);

// Jobs
router.route("/jobs").get(getAllJobs);
router.route("/jobs/:id").delete(deleteJob);

// Sync — mounted here so verifyJWT + verifyAdmin apply automatically
router.route("/sync/trigger").post(triggerSync);
router.route("/sync/stats").get(getSyncStats);

export default router;
