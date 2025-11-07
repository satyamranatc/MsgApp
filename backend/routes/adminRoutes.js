import express from "express";
import {
  createTeacher,
  getTeachers,
  getStudents
} from "../controllers/adminController.js";
import { protect, isAdmin, isTeacherOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require admin role
router.post("/create-teacher", protect, isAdmin, createTeacher);
router.get("/teachers", protect, isTeacherOrAdmin, getTeachers); // Teachers can also view teachers list
router.get("/students", protect, isAdmin, getStudents);

export default router;

