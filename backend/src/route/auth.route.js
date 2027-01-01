import { Router } from "express";
import {
  changePassword,
  login,
  logout,
  me,
  updateAccount,
} from "../controller/auth.controller.js";
import { loginLimiter, protect } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/login", loginLimiter, login);
router.post("/logout", protect, logout);
router.get("/me", protect, me);
router.patch("/account", protect, updateAccount);
router.patch("/password", protect, changePassword);

export default router;
