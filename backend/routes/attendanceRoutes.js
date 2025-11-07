import express from "express";
import {
  markAttendance,
  markAttendanceForAll,
  getMyAttendance,
  getClassAttendance,
  getStudentAttendance,
  getAllAttendance,
  getAttendanceReport
} from "../controllers/attendanceController.js";
import { protect, isTeacherOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Mark attendance (students mark their own, teachers can mark for specific student or themselves)
router.post("/mark", protect, markAttendance);

// Mark attendance for all students (teacher/admin only)
router.post("/mark-all", protect, isTeacherOrAdmin, markAttendanceForAll);

// Get student's own attendance for a class
router.get("/my-attendance/:classId", protect, getMyAttendance);

// Get attendance for a class on a specific date (admin/teacher view)
router.get("/class/:classId", protect, isTeacherOrAdmin, getClassAttendance);

// Get attendance history for a student in a class (admin/teacher view)
router.get("/class/:classId/student/:studentId", protect, isTeacherOrAdmin, getStudentAttendance);

// Admin: Get all attendance with search/filter
router.get("/all", protect, isTeacherOrAdmin, getAllAttendance);

// Admin: Get attendance report
router.get("/report", protect, isTeacherOrAdmin, getAttendanceReport);

export default router;

