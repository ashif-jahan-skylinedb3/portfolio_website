import { Router } from "express";
import {
  createBlog,
  deleteBlog,
  getAdminBlogs,
  getBlog,
  getBlogs,
  updateBlog,
} from "../controller/blog.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/blogs", getBlogs);
router.get("/blogs/:slug", getBlog);
router.get("/admin/blogs", protect, getAdminBlogs);
router.post("/blogs", protect, createBlog);
router.patch("/blogs/:id", protect, updateBlog);
router.delete("/blogs/:id", protect, deleteBlog);

export default router;
