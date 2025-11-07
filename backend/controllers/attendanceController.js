import Attendance from "../models/Attendance.js";
import Class from "../models/Class.js";
import User from "../models/User.js";

// Mark attendance for a student (students mark their own, teachers can mark for all)
export const markAttendance = async (req, res) => {
  try {
    const { classId, status, studentId } = req.body; // studentId is optional - if provided, teacher is marking for student
    const userId = req.userId; // From auth middleware

    if (!classId || !status) {
      return res.status(400).json({ error: "Class ID and status are required" });
    }

    if (!["offline-present", "online-present", "absent"].includes(status)) {
      return res.status(400).json({ error: "Invalid status. Must be 'offline-present', 'online-present', or 'absent'" });
    }

    // Get user to check role
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify class exists
    const classData = await Class.findById(classId);
    if (!classData) {
      return res.status(404).json({ error: "Class not found" });
    }

    let targetStudentId = userId; // Default to marking own attendance

    // If studentId is provided, teacher/admin is marking for a student
    if (studentId) {
      if (user.role !== "teacher" && user.role !== "admin") {
        return res.status(403).json({ error: "Only teachers and admins can mark attendance for students" });
      }
      
      // Verify the target student is a member of the class
      const isMember = classData.members.some(
        memberId => memberId.toString() === studentId.toString()
      );
      if (!isMember) {
        return res.status(403).json({ error: "Student is not a member of this class" });
      }
      
      targetStudentId = studentId;
    } else {
      // Student marking their own attendance
      if (user.role !== "student") {
        // Teachers/admins can also mark their own attendance
        if (user.role !== "teacher" && user.role !== "admin") {
          return res.status(403).json({ error: "Invalid request" });
        }
      }

      // Check if user is a member of the class
      const isMember = classData.members.some(
        memberId => memberId.toString() === userId.toString()
      );
      if (!isMember) {
        return res.status(403).json({ error: "You are not a member of this class" });
      }
    }

    // Get today's date (start of day) in UTC
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const startOfDay = new Date(today);
    const endOfDay = new Date(today);
    endOfDay.setUTCHours(23, 59, 59, 999);

    try {
      // Try to find existing attendance for today
      const existingAttendance = await Attendance.findOne({
        classId,
        studentId: targetStudentId,
        date: {
          $gte: startOfDay,
          $lte: endOfDay
        }
      });

      if (existingAttendance) {
        // Update existing attendance
        existingAttendance.status = status;
        existingAttendance.markedBy = userId; // Who marked/edited it
        await existingAttendance.save();
        res.json({
          success: true,
          message: "Attendance updated",
          attendance: existingAttendance
        });
      } else {
        // Create new attendance with today's date
        const newAttendance = await Attendance.create({
          classId,
          studentId: targetStudentId,
          date: new Date(), // Use current date/time
          status,
          markedBy: userId
        });
        res.json({
          success: true,
          message: "Attendance marked",
          attendance: newAttendance
        });
      }
    } catch (error) {
      if (error.code === 11000) {
        return res.status(400).json({ error: "Attendance already marked for today" });
      }
      throw error;
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Mark attendance for multiple students (teacher/admin only)
export const markAttendanceForAll = async (req, res) => {
  try {
    const { classId, attendances } = req.body; // attendances: [{studentId, status}]
    const userId = req.userId;

    if (!classId || !attendances || !Array.isArray(attendances)) {
      return res.status(400).json({ error: "Class ID and attendances array are required" });
    }

    // Get user to check role
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Only teachers and admins can mark attendance for all students
    if (user.role !== "teacher" && user.role !== "admin") {
      return res.status(403).json({ error: "Only teachers and admins can mark attendance for all students" });
    }

    // Verify class exists
    const classData = await Class.findById(classId);
    if (!classData) {
      return res.status(404).json({ error: "Class not found" });
    }

    // Get today's date (start of day) in UTC
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const startOfDay = new Date(today);
    const endOfDay = new Date(today);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const results = [];
    const errors = [];

    for (const attendance of attendances) {
      const { studentId, status } = attendance;

      if (!studentId || !status) {
        errors.push({ studentId, error: "Student ID and status are required" });
        continue;
      }

      if (!["offline-present", "online-present", "absent"].includes(status)) {
        errors.push({ studentId, error: "Invalid status" });
        continue;
      }

      // Check if student is a member of the class
      const isMember = classData.members.some(
        memberId => memberId.toString() === studentId.toString()
      );
      if (!isMember) {
        errors.push({ studentId, error: "Student is not a member of this class" });
        continue;
      }

      try {
        // Try to find existing attendance for today
        const existingAttendance = await Attendance.findOne({
          classId,
          studentId,
          date: {
            $gte: startOfDay,
            $lte: endOfDay
          }
        });

        if (existingAttendance) {
          // Update existing attendance
          existingAttendance.status = status;
          existingAttendance.markedBy = userId;
          await existingAttendance.save();
          results.push({
            studentId,
            status: "updated",
            attendance: existingAttendance
          });
        } else {
          // Create new attendance
          const newAttendance = await Attendance.create({
            classId,
            studentId,
            date: new Date(),
            status,
            markedBy: userId
          });
          results.push({
            studentId,
            status: "created",
            attendance: newAttendance
          });
        }
      } catch (error) {
        if (error.code === 11000) {
          errors.push({ studentId, error: "Attendance already marked for today" });
        } else {
          errors.push({ studentId, error: error.message });
        }
      }
    }

    res.json({
      success: true,
      results,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get student's own attendance for a class
export const getMyAttendance = async (req, res) => {
  try {
    const { classId } = req.params;
    const userId = req.userId;

    // Verify class exists
    const classData = await Class.findById(classId);
    if (!classData) {
      return res.status(404).json({ error: "Class not found" });
    }

    // Check if user is a member
    const isMember = classData.members.some(
      memberId => memberId.toString() === userId.toString()
    );
    if (!isMember) {
      return res.status(403).json({ error: "You are not a member of this class" });
    }

    // Get today's attendance
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const startOfDay = new Date(today);
    const endOfDay = new Date(today);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const todayAttendance = await Attendance.findOne({
      classId,
      studentId: userId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    // Get all attendance history for this student in this class
    const allAttendance = await Attendance.find({
      classId,
      studentId: userId
    })
      .sort({ date: -1 })
      .limit(30); // Last 30 records

    res.json({
      today: todayAttendance,
      history: allAttendance
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get attendance for a class on a specific date
export const getClassAttendance = async (req, res) => {
  try {
    const { classId } = req.params;
    const { date } = req.query; // Optional date query parameter

    // Verify class exists
    const classData = await Class.findById(classId)
      .populate("members", "name email");
    if (!classData) {
      return res.status(404).json({ error: "Class not found" });
    }

    // Get date (default to today)
    let targetDate = new Date();
    if (date) {
      targetDate = new Date(date);
    }
    targetDate.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    // Get attendance records for the date
    const attendanceRecords = await Attendance.find({
      classId,
      date: {
        $gte: targetDate,
        $lte: endOfDay
      }
    })
      .populate("studentId", "name email")
      .populate("markedBy", "name");

    // Create a map of student attendance
    const attendanceMap = {};
    attendanceRecords.forEach(record => {
      attendanceMap[record.studentId._id.toString()] = {
        studentId: record.studentId._id,
        studentName: record.studentId.name,
        studentEmail: record.studentId.email,
        status: record.status,
        markedBy: record.markedBy.name,
        markedAt: record.createdAt
      };
    });

    // Include all members with their attendance status
    const membersWithAttendance = classData.members.map(member => {
      const memberId = member._id.toString();
      return {
        studentId: member._id,
        studentName: member.name,
        studentEmail: member.email,
        status: attendanceMap[memberId]?.status || "not-marked",
        markedBy: attendanceMap[memberId]?.markedBy || null,
        markedAt: attendanceMap[memberId]?.markedAt || null
      };
    });

    res.json({
      classId,
      date: targetDate,
      members: membersWithAttendance,
      attendanceRecords
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get attendance history for a student in a class (admin/teacher view)
export const getStudentAttendance = async (req, res) => {
  try {
    const { classId, studentId } = req.params;

    const attendanceRecords = await Attendance.find({
      classId,
      studentId
    })
      .populate("markedBy", "name")
      .sort({ date: -1 });

    res.json(attendanceRecords);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Admin: Get all attendance with search/filter options
export const getAllAttendance = async (req, res) => {
  try {
    const { classId, date, studentName, startDate, endDate, teacherOrClassName } = req.query;
    const userId = req.userId;

    // Get user to check role
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Only admins and teachers can view all attendance
    if (user.role !== "admin" && user.role !== "teacher") {
      return res.status(403).json({ error: "Only admins and teachers can view all attendance" });
    }

    // Build query
    const query = {};

    if (classId) {
      query.classId = classId;
    }

    if (date) {
      const targetDate = new Date(date);
      targetDate.setUTCHours(0, 0, 0, 0);
      const endOfDay = new Date(targetDate);
      endOfDay.setUTCHours(23, 59, 59, 999);
      query.date = {
        $gte: targetDate,
        $lte: endOfDay
      };
    } else if (startDate && endDate) {
      const start = new Date(startDate);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setUTCHours(23, 59, 59, 999);
      query.date = {
        $gte: start,
        $lte: end
      };
    }

    let attendanceRecords = await Attendance.find(query)
      .populate("studentId", "name email")
      .populate("classId", "name classCode")
      .populate("markedBy", "name")
      .sort({ date: -1 });

    // Filter by student name if provided
    if (studentName) {
      const searchName = studentName.toLowerCase();
      attendanceRecords = attendanceRecords.filter(record => 
        record.studentId?.name?.toLowerCase().includes(searchName) ||
        record.studentId?.email?.toLowerCase().includes(searchName)
      );
    }

    // Filter by teacher name or class name if provided
    if (teacherOrClassName) {
      const searchTerm = teacherOrClassName.toLowerCase();
      attendanceRecords = attendanceRecords.filter(record => 
        record.classId?.name?.toLowerCase().includes(searchTerm) ||
        record.classId?.classCode?.toLowerCase().includes(searchTerm) ||
        record.markedBy?.name?.toLowerCase().includes(searchTerm)
      );
    }

    res.json({
      count: attendanceRecords.length,
      records: attendanceRecords
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Admin: Get attendance report/summary
export const getAttendanceReport = async (req, res) => {
  try {
    const { classId, startDate, endDate } = req.query;
    const userId = req.userId;

    // Get user to check role
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Only admins and teachers can view reports
    if (user.role !== "admin" && user.role !== "teacher") {
      return res.status(403).json({ error: "Only admins and teachers can view reports" });
    }

    // Build date range
    const start = startDate ? new Date(startDate) : new Date();
    start.setUTCHours(0, 0, 0, 0);
    const end = endDate ? new Date(endDate) : new Date();
    end.setUTCHours(23, 59, 59, 999);

    const query = {
      date: {
        $gte: start,
        $lte: end
      }
    };

    if (classId) {
      query.classId = classId;
    }

    const attendanceRecords = await Attendance.find(query)
      .populate("studentId", "name email")
      .populate("classId", "name classCode");

    // Calculate statistics
    const stats = {
      total: attendanceRecords.length,
      offlinePresent: attendanceRecords.filter(a => a.status === "offline-present").length,
      onlinePresent: attendanceRecords.filter(a => a.status === "online-present").length,
      absent: attendanceRecords.filter(a => a.status === "absent").length,
      byClass: {},
      byStudent: {}
    };

    // Group by class
    attendanceRecords.forEach(record => {
      const className = record.classId?.name || "Unknown";
      if (!stats.byClass[className]) {
        stats.byClass[className] = {
          total: 0,
          offlinePresent: 0,
          onlinePresent: 0,
          absent: 0
        };
      }
      stats.byClass[className].total++;
      stats.byClass[className][record.status]++;
    });

    // Group by student
    attendanceRecords.forEach(record => {
      const studentName = record.studentId?.name || "Unknown";
      if (!stats.byStudent[studentName]) {
        stats.byStudent[studentName] = {
          total: 0,
          offlinePresent: 0,
          onlinePresent: 0,
          absent: 0
        };
      }
      stats.byStudent[studentName].total++;
      stats.byStudent[studentName][record.status]++;
    });

    res.json({
      dateRange: {
        start,
        end
      },
      statistics: stats,
      records: attendanceRecords
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

