import User from "../models/User.js";
import bcrypt from "bcryptjs";

// Create a teacher (admin only)
export const createTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const adminId = req.userId; // From auth middleware

    // Get admin user to verify role
    const admin = await User.findById(adminId);
    if (!admin) {
      return res.status(404).json({ error: "User not found" });
    }

    if (admin.role !== "admin") {
      return res.status(403).json({ error: "Only admins can create teachers" });
    }

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Please provide name, email, and password" });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User with this email already exists" });
    }

    // Create teacher
    const teacher = await User.create({
      name,
      email,
      password,
      role: "teacher"
    });

    res.status(201).json({
      id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      role: teacher.role
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all teachers (admin and teachers can view)
export const getTeachers = async (req, res) => {
  try {
    const userId = req.userId;

    // Get user to verify role
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Admins and teachers can view teachers list
    if (user.role !== "admin" && user.role !== "teacher") {
      return res.status(403).json({ error: "Only admins and teachers can view teachers" });
    }

    const teachers = await User.find({ role: "teacher" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all students
export const getStudents = async (req, res) => {
  try {
    const adminId = req.userId;

    // Get admin user to verify role
    const admin = await User.findById(adminId);
    if (!admin) {
      return res.status(404).json({ error: "User not found" });
    }

    if (admin.role !== "admin") {
      return res.status(403).json({ error: "Only admins can view students" });
    }

    const students = await User.find({ role: "student" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

