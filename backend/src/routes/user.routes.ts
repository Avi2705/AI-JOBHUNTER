import { Router } from "express";
import {
  ping, authPing, registerUser, loginUser, logoutUser,
  getUserProfile, updateUserProfile, updateProfilePicture,
  addSkill, removeSkill, updateResume, uploadResume,
  userPublicProfile, debugProfile, deleteResume,
  forgotPassword, resetPassword, viewResume, downloadResume,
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
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validation/schemas.js";

const router = Router();

// Public
router.route("/ping").get(ping);
router.route("/auth-ping").get(verifyJWT, authPing);
router.route("/public-profile/:id?").get(userPublicProfile);
router.route("/resume/view/:id?").get(viewResume);
router.route("/resume/download/:id?").get(downloadResume);

// Auth
router.route("/signup").post(validate(signupSchema), registerUser);
router.route("/login").post(validate(loginSchema), loginUser);
router.route("/logout").get(verifyJWT, logoutUser);
router.route("/forgot-password").post(validate(forgotPasswordSchema), forgotPassword);
router.route("/reset-password").post(validate(resetPasswordSchema), resetPassword);

// Profile
router.route("/profile").get(verifyJWT, getUserProfile);
router.route("/profile/jobseeker").patch(verifyJWT, validate(updateJobSeekerProfileSchema), updateUserProfile);
router.route("/profile-picture").post(verifyJWT, upload.single("profilePicture"), updateProfilePicture);

// Skills
router.route("/add-skill").post(verifyJWT, validate(skillSchema), addSkill);
router.route("/remove-skill").post(verifyJWT, validate(skillSchema), removeSkill);

// Resume
router.route("/resume").post(verifyJWT, upload.single("resume"), uploadResume);
router.route("/resume").delete(verifyJWT, deleteResume);

// Saved jobs
router.route("/saved-jobs").get(verifyJWT, getSavedJobs);

// Debug — shows raw savedJobs + applications stored in DB for the logged-in user
router.route("/debug-profile").get(verifyJWT, debugProfile);
router.route("/resume/score").post(verifyJWT, validate(atsScoreSchema), scoreResume);
router.route("/profile/gap-analysis").post(verifyJWT, profileGapAnalysis);

export default router;
