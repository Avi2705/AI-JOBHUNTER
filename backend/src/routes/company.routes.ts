import { Router } from "express";
import {
  getAllJobListings, getActiveJobListings, getNonActiveJobListings,
  getAllApplications, getShortListedCandidates,
  removeFromApplications, shortlistCandidate, removeFromShortlist,
} from "../controllers/company.controllers.js";
import { verifyJWT }      from "../middlewares/auth.middleware.js";
import { verifyEmployer } from "../middlewares/verifyEmployer.middleware.js";

const router = Router();

// All company routes require auth + employer role
router.use(verifyJWT, verifyEmployer);

router.route("/listings").get(getAllJobListings);
router.route("/active-listings").get(getActiveJobListings);
router.route("/non-active-listings").get(getNonActiveJobListings);
router.route("/applications").get(getAllApplications);
router.route("/shortlisted-candidates").get(getShortListedCandidates);
router.route("/remove-from-applications").post(removeFromApplications);
router.route("/shortlist-candidate").post(shortlistCandidate);
router.route("/remove-from-shortlisted").post(removeFromShortlist);

export default router;
