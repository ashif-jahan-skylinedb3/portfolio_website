import express, { Router } from "express";
import { uploadImage } from "../controller/upload.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", protect, express.raw({ type: "image/*", limit: "10mb" }), uploadImage);

export default router;
