import { Router } from "express";
import { triggerSync, getSyncStats } from "../controllers/sync.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { verifyAdmin } from "../middlewares/verifyAdmin.middleware.js";

const router = Router();

// Both routes require admin access
router.use(verifyJWT, verifyAdmin);

router.route("/trigger").post(triggerSync);
router.route("/stats").get(getSyncStats);

export default router;
