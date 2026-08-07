import { Router } from "express";
import {
  ping, authPing, registerUser, loginUser, logoutUser,
  getUserProfile, updateUserProfile, updateProfilePicture,
  addSkill, removeSkill, updateResume, userPublicProfile,
} from "../controllers/user.controller.js";
import { verifyJWT }          from "../middlewares/auth.middleware.js";
import { upload }             from "../middlewares/multer.middleware.js";
import { validate }           from "../middlewares/validate.middleware.js";
import { getSavedJobs }       from "../controllers/job.controllers.js";
import { scoreResume, profileGapAnalysis } from "../controllers/ats.controller.js";
import {
  signupSchema,
  loginSchema,
  updateJobSeekerProfileSchema,
  skillSchema,
  atsScoreSchema,
} from "../validation/schemas.js";

const router = Router();

// Public
router.route("/ping").get(ping);
router.route("/auth-ping").get(verifyJWT, authPing);
router.route("/public-profile/:id?").get(userPublicProfile);

// Auth
router.route("/signup").post(validate(signupSchema), registerUser);
router.route("/login").post(validate(loginSchema), loginUser);
router.route("/logout").get(verifyJWT, logoutUser);

// Profile
router.route("/profile").get(verifyJWT, getUserProfile);
router.route("/profile/jobseeker").patch(verifyJWT, validate(updateJobSeekerProfileSchema), updateUserProfile);
router.route("/profile-picture").post(verifyJWT, upload.single("profilePicture"), updateProfilePicture);

// Skills
router.route("/add-skill").post(verifyJWT, validate(skillSchema), addSkill);
router.route("/remove-skill").post(verifyJWT, validate(skillSchema), removeSkill);

// Resume
router.route("/resume").post(verifyJWT, updateResume);

// Saved jobs
router.route("/saved-jobs").get(verifyJWT, getSavedJobs);

// AI features
router.route("/resume/score").post(verifyJWT, validate(atsScoreSchema), scoreResume);
router.route("/profile/gap-analysis").post(verifyJWT, profileGapAnalysis);

export default router;
