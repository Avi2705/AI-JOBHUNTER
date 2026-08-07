import { Router } from "express";
import {
  applyForJob,
  getCompanies,
  getJobById,
  getJobLocations,
  getJobs,
  ping,
  postJob,
  removeSavedJob,
  saveJob,
  sendJobDescription,
  getMatchScore,
} from "../controllers/job.controllers.js";
import { authPing } from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Ping
router.route("/ping").get(ping);
router.route("/auth-ping").get(verifyJWT, authPing);

// Jobs
router.route("/jobs").get(getJobs);
router.route("/jobs/:id?").get(getJobById);
router.route("/jobs").post(verifyJWT, postJob);

// AI
router.route("/generate-job-description").post(verifyJWT, sendJobDescription);
router.route("/match-score").post(verifyJWT, getMatchScore);

// Applications
router.route("/apply/:id?").post(verifyJWT, applyForJob);
router.route("/save/:id?").post(verifyJWT, saveJob);
router.route("/remove-saved-job/:id?").post(verifyJWT, removeSavedJob);

// Misc
router.route("/job-locations").get(getJobLocations);
router.route("/companies").get(getCompanies);

export default router;
