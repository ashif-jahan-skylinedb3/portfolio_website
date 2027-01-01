import { Router } from "express";
import { getSite, updateSite } from "../controller/site.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/site", getSite);
router.patch("/site", protect, updateSite);

export default router;
