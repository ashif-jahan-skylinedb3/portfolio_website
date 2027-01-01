import { Router } from "express";
import {
  createProject,
  deleteProject,
  getAdminProjects,
  getProject,
  getProjects,
  updateProject,
} from "../controller/project.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/projects", getProjects);
router.get("/projects/:slug", getProject);
router.get("/admin/projects", protect, getAdminProjects);
router.post("/projects", protect, createProject);
router.patch("/projects/:id", protect, updateProject);
router.delete("/projects/:id", protect, deleteProject);

export default router;
