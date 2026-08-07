import { Router } from "express";
import {
  ping, getJobs, getJobById, postJob,
  sendJobDescription, getMatchScore,
  applyForJob, saveJob, removeSavedJob,
  getJobLocations, getCompanies,
} from "../controllers/job.controllers.js";
import { authPing }       from "../controllers/user.controller.js";
import { verifyJWT }      from "../middlewares/auth.middleware.js";
import { verifyEmployer } from "../middlewares/verifyEmployer.middleware.js";
import { validate }       from "../middlewares/validate.middleware.js";
import { postJobSchema }  from "../validation/schemas.js";

const router = Router();

router.route("/ping").get(ping);
router.route("/auth-ping").get(verifyJWT, authPing);

// Job listing — public read, employer-only write
router.route("/jobs").get(getJobs).post(verifyJWT, verifyEmployer, validate(postJobSchema), postJob);
router.route("/jobs/:id?").get(getJobById);

// Employer-only AI job description
router.route("/generate-job-description").post(verifyJWT, verifyEmployer, sendJobDescription);

// Job seeker actions — auth required, role enforced in controller
router.route("/match-score").post(verifyJWT, getMatchScore);
router.route("/apply/:id?").post(verifyJWT, applyForJob);
router.route("/save/:id?").post(verifyJWT, saveJob);
router.route("/remove-saved-job/:id?").post(verifyJWT, removeSavedJob);

// Public
router.route("/job-locations").get(getJobLocations);
router.route("/companies").get(getCompanies);

export default router;
