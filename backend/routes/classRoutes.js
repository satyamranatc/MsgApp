import express from "express";
import {
  createClass,
  joinClass,
  getUserClasses,
  getClassById,
  getAllClasses
} from "../controllers/classController.js";
import { protect, isTeacherOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only teachers and admins can create classes
router.post("/create", protect, isTeacherOrAdmin, createClass);
router.post("/join", protect, joinClass);
router.get("/my-classes", protect, getUserClasses);
router.get("/all", protect, isTeacherOrAdmin, getAllClasses); // Get all classes for filtering
router.get("/:id", getClassById);

export default router;

