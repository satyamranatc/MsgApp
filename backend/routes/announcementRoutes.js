import express from "express";
import {
  createAnnouncement,
  getClassAnnouncements
} from "../controllers/announcementController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create", protect, createAnnouncement);
router.get("/class/:classId", getClassAnnouncements);

export default router;

