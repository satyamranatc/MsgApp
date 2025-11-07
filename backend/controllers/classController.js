import Class from "../models/Class.js";
import User from "../models/User.js";

// Generate unique class code
const generateClassCode = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Create a new class
export const createClass = async (req, res) => {
  try {
    const { name, description } = req.body;
    const userId = req.userId; // From auth middleware

    if (!name) {
      return res.status(400).json({ error: "Class name is required" });
    }

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Only teachers and admins can create classes
    if (user.role !== "teacher" && user.role !== "admin") {
      return res.status(403).json({ error: "Only teachers and admins can create classes" });
    }

    // Generate unique class code
    let classCode;
    let isUnique = false;
    while (!isUnique) {
      classCode = generateClassCode();
      const existingClass = await Class.findOne({ classCode });
      if (!existingClass) {
        isUnique = true;
      }
    }

    const newClass = await Class.create({
      name,
      description: description || "",
      classCode,
      createdBy: user._id,
      members: [user._id]
    });

    // Add class to user's joinedClasses
    user.joinedClasses.push(newClass._id);
    await user.save();

    res.status(201).json(newClass);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Join a class by code
export const joinClass = async (req, res) => {
  try {
    const { classCode } = req.body;
    const userId = req.userId; // From auth middleware

    if (!classCode) {
      return res.status(400).json({ error: "Class code is required" });
    }

    const classToJoin = await Class.findOne({ classCode: classCode.toUpperCase() });
    if (!classToJoin) {
      return res.status(404).json({ error: "Class not found" });
    }

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if user is already a member
    if (classToJoin.members.some(memberId => memberId.toString() === user._id.toString())) {
      return res.status(400).json({ error: "User is already a member of this class" });
    }

    // Add user to class members
    classToJoin.members.push(user._id);
    await classToJoin.save();

    // Add class to user's joinedClasses
    if (!user.joinedClasses.some(classId => classId.toString() === classToJoin._id.toString())) {
      user.joinedClasses.push(classToJoin._id);
      await user.save();
    }

    res.json(classToJoin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all classes for a user
export const getUserClasses = async (req, res) => {
  try {
    const userId = req.userId; // From auth middleware

    // Get classes where user is a member
    const classes = await Class.find({ members: userId })
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    // Separate classes created by user and classes joined
    const createdClasses = classes.filter(c => c.createdBy._id.toString() === userId.toString());
    const joinedClasses = classes.filter(c => c.createdBy._id.toString() !== userId.toString());

    res.json({
      all: classes,
      created: createdClasses,
      joined: joinedClasses
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get class by ID
export const getClassById = async (req, res) => {
  try {
    const { id } = req.params;

    const classData = await Class.findById(id)
      .populate("createdBy", "name email")
      .populate("members", "name email");

    if (!classData) {
      return res.status(404).json({ error: "Class not found" });
    }

    res.json(classData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all classes (for admin/teacher to filter by teacher)
export const getAllClasses = async (req, res) => {
  try {
    const userId = req.userId;

    // Get user to check role
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Only admins and teachers can view all classes
    if (user.role !== "admin" && user.role !== "teacher") {
      return res.status(403).json({ error: "Only admins and teachers can view all classes" });
    }

    const classes = await Class.find()
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

