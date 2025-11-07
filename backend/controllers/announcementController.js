import Announcement from "../models/Announcement.js";
import Class from "../models/Class.js";
import User from "../models/User.js";

// Create an announcement
export const createAnnouncement = async (req, res) => {
  try {
    const { title, content, classId } = req.body;
    const userId = req.userId; // From auth middleware

    if (!title || !content || !classId) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Verify class exists and user is a member
    const classData = await Class.findById(classId);
    if (!classData) {
      return res.status(404).json({ error: "Class not found" });
    }

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if user is a member of the class
    const isMember = classData.members.some(memberId => memberId.toString() === user._id.toString());
    if (!isMember) {
      return res.status(403).json({ error: "You are not a member of this class" });
    }

    const announcement = await Announcement.create({
      title,
      content,
      classId,
      createdBy: user._id
    });

    const populatedAnnouncement = await Announcement.findById(announcement._id)
      .populate("createdBy", "name email")
      .populate("classId", "name classCode");

    res.status(201).json(populatedAnnouncement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all announcements for a class
export const getClassAnnouncements = async (req, res) => {
  try {
    const { classId } = req.params;

    const announcements = await Announcement.find({ classId })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

