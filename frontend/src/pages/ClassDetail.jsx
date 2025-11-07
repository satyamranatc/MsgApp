import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, GraduationCap, Plus, Bell, User, LogIn, CheckCircle, Clock, XCircle } from 'lucide-react'
import axios from 'axios'
import { API_BASE_URL } from '../config'
import { useAuth } from '../context/AuthContext'
import { renderTextWithLinks } from '../utils/linkify.jsx'
import PageWrapper from '../components/PageWrapper'

const API_URL = API_BASE_URL

function ClassDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isTeacher, isStudent } = useAuth()
  const [classData, setClassData] = useState(null)
  const [announcements, setAnnouncements] = useState([])
  const [attendance, setAttendance] = useState([])
  const [myAttendance, setMyAttendance] = useState(null)
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [showAttendanceModal, setShowAttendanceModal] = useState(false)
  const [showTeacherAttendanceModal, setShowTeacherAttendanceModal] = useState(false)
  const [joinClassCode, setJoinClassCode] = useState('')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [attendanceData, setAttendanceData] = useState({})

  useEffect(() => {
    if (id) {
      fetchClassData()
      fetchAnnouncements()
      if (isTeacher) {
        fetchAttendance()
        fetchMyAttendance() // Teachers can also mark their own attendance
      } else if (isStudent) {
        fetchMyAttendance()
      }
    }
  }, [id, isTeacher, isStudent])

  const fetchClassData = async () => {
    try {
      const response = await axios.get(`${API_URL}/classes/${id}`)
      setClassData(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch class data')
    }
  }

  const fetchAnnouncements = async () => {
    try {
      const response = await axios.get(`${API_URL}/announcements/class/${id}`)
      setAnnouncements(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch announcements')
    }
  }

  const fetchAttendance = async () => {
    try {
      const response = await axios.get(`${API_URL}/attendance/class/${id}`)
      setAttendance(response.data.members || [])
    } catch (err) {
      setAttendance([])
    }
  }

  const fetchMyAttendance = async () => {
    try {
      const response = await axios.get(`${API_URL}/attendance/my-attendance/${id}`)
      setMyAttendance(response.data.today)
      if (response.data.today) {
        setSelectedStatus(response.data.today.status)
      }
    } catch (err) {
      setMyAttendance(null)
    }
  }

  const handleMarkAttendance = async (e) => {
    e.preventDefault()
    if (!selectedStatus) {
      setError('Please select your attendance status')
      return
    }

    setLoading(true)
    setError('')

    try {
      await axios.post(`${API_URL}/attendance/mark`, {
        classId: id,
        status: selectedStatus
      })

      setShowAttendanceModal(false)
      fetchMyAttendance()
      if (isTeacher) {
        fetchAttendance()
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to mark attendance')
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAttendanceForAll = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Convert attendanceData to array format
      const attendances = Object.entries(attendanceData).map(([studentId, status]) => ({
        studentId,
        status
      }))

      await axios.post(`${API_URL}/attendance/mark-all`, {
        classId: id,
        attendances
      })

      setShowTeacherAttendanceModal(false)
      fetchAttendance()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to mark attendance')
    } finally {
      setLoading(false)
    }
  }

  const handleEditStudentAttendance = async (studentId, status) => {
    setLoading(true)
    setError('')

    try {
      await axios.post(`${API_URL}/attendance/mark`, {
        classId: id,
        studentId,
        status
      })

      fetchAttendance()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update attendance')
    } finally {
      setLoading(false)
    }
  }

  const handleAttendanceStatusChange = (studentId, status) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: status
    }))
  }

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault()
    if (!title || !content) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)
    setError('')

    try {
      await axios.post(`${API_URL}/announcements/create`, {
        title,
        content,
        classId: id
      })

      setShowAnnouncementModal(false)
      setTitle('')
      setContent('')
      fetchAnnouncements()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create announcement')
    } finally {
      setLoading(false)
    }
  }

  const handleJoinClass = async (e) => {
    e.preventDefault()
    if (!joinClassCode) {
      setError('Please enter a class code')
      return
    }

    setError('')
    setLoading(true)

    try {
      const response = await axios.post(`${API_URL}/classes/join`, {
        classCode: joinClassCode.toUpperCase()
      })

      setShowJoinModal(false)
      setJoinClassCode('')
      // Navigate to the joined class
      navigate(`/class/${response.data._id}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to join class')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <PageWrapper className="flex flex-col gap-10">
      <header className="flex flex-col gap-6 rounded-3xl border border-[#1a1a1a] bg-[#101012]/90 px-6 py-6 shadow-[0_0_40px_rgba(37,99,235,0.12)] backdrop-blur">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-5">
            <button
              onClick={() => navigate('/classes')}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#1a1a1a] bg-[#151517] text-white transition-all hover:border-white/30 hover:bg-[#1c1c20]"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-[#7c7c7c]">Classroom</p>
              <h1 className="text-3xl font-semibold tracking-tight text-white">
                {classData?.name || 'Loading class'}
              </h1>
              {classData?.description && (
                <p className="mt-2 max-w-2xl text-sm font-light text-[#b3b3b3]">
                  {classData.description}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-4 py-2 text-xs font-mono text-white">
              Code: {classData?.classCode || '— — —'}
            </span>
            <span className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-4 py-2 text-sm font-medium text-white/80">
              <User className="h-4 w-4 text-[#b3b3b3]" />
              {(classData?.members?.length ?? 0) + 1} total
            </span>
            <button
              onClick={() => setShowJoinModal(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#111113]/90 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:border-white/30 hover:bg-[#18181a]"
            >
              <LogIn className="h-4 w-4" />
              Join Class
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-10">
        <div className="space-y-10">
          {error && (
            <div className="rounded-2xl border border-[#1f1f1f] bg-[#131315]/90 px-5 py-4 text-sm font-medium text-white shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
              {error}
            </div>
          )}

          {classData && (
            <div className="rounded-3xl border border-[#1f1f1f] bg-[#101012]/90 p-6 sm:p-8 shadow-[0_0_50px_rgba(15,118,255,0.08)]">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#1f1f1f] bg-[#151517] text-white">
                    <GraduationCap className="h-7 w-7" />
                  </span>
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-white">{classData.name}</h2>
                    <p className="text-sm font-light text-[#b3b3b3]">
                      Facilitated by {classData.createdBy?.name || 'Unknown instructor'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-[#b3b3b3] md:justify-end">
                  <span className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-4 py-2 text-white">
                    <User className="h-4 w-4 text-[#b3b3b3]" />
                    {classData.members?.length || 0} learner(s)
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-4 py-2 font-mono text-white">
                    {classData.classCode}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Attendance Section (for students - mark their own) */}
          {isStudent && (
            <div className="rounded-3xl border border-[#1f1f1f] bg-[#101012]/90 p-6 sm:p-8 shadow-[0_0_50px_rgba(37,99,235,0.08)]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-white">
                  <CheckCircle className="h-6 w-6" />
                  My Attendance
                </h2>
                <button
                  onClick={() => setShowAttendanceModal(true)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-transparent bg-white px-5 py-2.5 font-semibold text-black transition-all hover:bg-[#e0e0e0]"
                >
                  <Plus className="h-4 w-4" />
                  {myAttendance ? 'Update Attendance' : 'Mark Attendance'}
                </button>
              </div>
              <div className="mt-5">
                {myAttendance ? (
                  <div
                    className={`rounded-2xl border-2 px-5 py-4 ${
                      myAttendance.status === 'offline-present' || myAttendance.status === 'online-present'
                        ? 'border-white bg-[#1a1a1a]'
                        : 'border-[#1f1f1f] bg-[#151517]'
                    }`}
                  >
                    <div className="text-sm font-medium uppercase tracking-[0.2em] text-[#7c7c7c]">Today's Status</div>
                    <div className="mt-2 text-lg text-white">
                      {myAttendance.status === 'offline-present' && '🟢 Offline Present'}
                      {myAttendance.status === 'online-present' && '🟡 Online Present'}
                      {myAttendance.status === 'absent' && '🔴 Absent'}
                    </div>
                    <div className="mt-3 text-sm font-light text-[#b3b3b3]">
                      Marked on {new Date(myAttendance.date).toLocaleDateString()}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#1f1f1f] bg-[#151517] px-5 py-4 text-[#b3b3b3]">
                    You haven't marked your attendance today.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Attendance Section (for teachers - can mark and edit) */}
          {isTeacher && (
            <div className="rounded-3xl border border-[#1f1f1f] bg-[#101012]/90 p-6 sm:p-8 shadow-[0_0_60px_rgba(168,85,247,0.08)]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-white">
                  <CheckCircle className="h-6 w-6" />
                  Class Attendance
                </h2>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      if (classData?.members) {
                        const initialData = {}
                        classData.members.forEach(member => {
                          const existing = attendance.find(a => a.studentId === member._id)
                          initialData[member._id] = existing?.status || 'absent'
                        })
                        setAttendanceData(initialData)
                      }
                      setShowTeacherAttendanceModal(true)
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl border border-transparent bg-white px-5 py-2.5 font-semibold text-black transition-all hover:bg-[#e0e0e0]"
                  >
                    <Plus className="h-4 w-4" />
                    Mark All
                  </button>
                </div>
              </div>

              {myAttendance && (
                <div
                  className={`mt-5 rounded-2xl border-2 px-5 py-4 ${
                    myAttendance.status === 'offline-present' || myAttendance.status === 'online-present'
                      ? 'border-white bg-[#1a1a1a]'
                      : 'border-[#1f1f1f] bg-[#151517]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">Your Attendance</div>
                      <div className="mt-2 text-sm text-white">
                        {myAttendance.status === 'offline-present' && '🟢 Offline Present'}
                        {myAttendance.status === 'online-present' && '🟡 Online Present'}
                        {myAttendance.status === 'absent' && '🔴 Absent'}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedStatus(myAttendance.status)
                        setShowAttendanceModal(true)
                      }}
                      className="text-sm font-medium text-white transition-colors hover:text-[#e0e0e0]"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              )}

              {attendance.length > 0 ? (
                <div className="mt-6 space-y-4">
                  <div className="text-sm font-light text-[#b3b3b3]">
                    Today's Attendance ({new Date().toLocaleDateString()})
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {attendance.map((member) => (
                      <div
                        key={member.studentId}
                        className={`flex flex-col gap-3 rounded-2xl border px-4 py-4 transition-all ${
                          member.status === 'offline-present' || member.status === 'online-present'
                            ? 'border-white bg-[#1a1a1a]'
                            : 'border-[#1f1f1f] bg-[#151517]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="text-sm font-semibold text-white">{member.studentName}</div>
                            <div className="mt-1 text-sm text-white">
                              {member.status === 'offline-present' && '🟢 Offline Present'}
                              {member.status === 'online-present' && '🟡 Online Present'}
                              {member.status === 'absent' && '🔴 Absent'}
                              {member.status === 'not-marked' && '⚪ Not Marked'}
                            </div>
                            {member.markedBy && (
                              <div className="mt-2 text-xs font-light text-[#b3b3b3]">
                                Marked by {member.markedBy}
                              </div>
                            )}
                          </div>
                          {member.status !== 'not-marked' && (
                            <div className="flex flex-shrink-0 flex-col gap-1">
                              <button
                                onClick={() => handleEditStudentAttendance(member.studentId, 'offline-present')}
                                className="inline-flex items-center justify-center rounded-lg border border-[#1f1f1f] bg-[#151517] px-2 py-1 text-xs transition-all hover:border-white/30 hover:bg-[#1c1c20]"
                                title="Mark as Offline Present"
                              >
                                🟢
                              </button>
                              <button
                                onClick={() => handleEditStudentAttendance(member.studentId, 'online-present')}
                                className="inline-flex items-center justify-center rounded-lg border border-[#1f1f1f] bg-[#151517] px-2 py-1 text-xs transition-all hover:border-white/30 hover:bg-[#1c1c20]"
                                title="Mark as Online Present"
                              >
                                🟡
                              </button>
                              <button
                                onClick={() => handleEditStudentAttendance(member.studentId, 'absent')}
                                className="inline-flex items-center justify-center rounded-lg border border-[#1f1f1f] bg-[#151517] px-2 py-1 text-xs transition-all hover:border-white/30 hover:bg-[#1c1c20]"
                                title="Mark as Absent"
                              >
                                🔴
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="py-4 text-center font-light text-[#b3b3b3]">No attendance records for today</p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-white">
              <Bell className="h-6 w-6" />
              Announcements
            </h2>
            <button
              onClick={() => setShowAnnouncementModal(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-transparent bg-white px-5 py-2.5 font-semibold text-black transition-all hover:bg-[#e0e0e0]"
            >
              <Plus className="h-4 w-4" />
              New Announcement
            </button>
          </div>

          {announcements.length === 0 ? (
            <div className="grid gap-4 rounded-3xl border border-[#1f1f1f] bg-[#101012]/90 px-8 py-14 text-center shadow-[0_0_60px_rgba(59,130,246,0.08)]">
              <Bell className="mx-auto h-14 w-14 text-white/15" />
              <div className="space-y-2">
                <p className="text-lg font-semibold text-white">No announcements yet</p>
                <p className="text-sm font-light text-[#b3b3b3]">Share updates, resources, or reminders with your class.</p>
              </div>
              <button
                onClick={() => setShowAnnouncementModal(true)}
                className="mx-auto inline-flex items-center gap-2 rounded-2xl border border-transparent bg-white px-6 py-3 font-semibold text-black transition-all hover:bg-[#e0e0e0]"
              >
                <Plus className="h-4 w-4" />
                Create the first one
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <div
                  key={announcement._id}
                  className="bg-[#151515] border border-[#2a2a2a] rounded-xl p-6 border-l-4 border-white"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-white mb-2 tracking-tight">
                        {announcement.title}
                      </h3>
                      <div className="text-[#b3b3b3] whitespace-pre-wrap break-words font-light">
                        {renderTextWithLinks(announcement.content)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#2a2a2a]">
                    <div className="flex items-center gap-2 text-sm text-[#b3b3b3]">
                      <User className="h-4 w-4" />
                      <span>
                        {announcement.createdBy?.name || 'Unknown'}
                      </span>
                    </div>
                    <span className="text-sm text-[#b3b3b3] font-light">
                      {formatDate(announcement.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Announcement Modal */}
      {showAnnouncementModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#151515] border border-[#2a2a2a] rounded-xl shadow-2xl max-w-2xl w-full p-6">
            <h2 className="text-2xl font-semibold text-white mb-4 tracking-tight">Create Announcement</h2>
            <form onSubmit={handleCreateAnnouncement}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#b3b3b3] mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter announcement title"
                  className="w-full px-4 py-2 bg-(--bg-primary) border border-[#2a2a2a] text-white placeholder-[#808080] rounded-lg focus:ring-2 focus:ring-white focus:border-transparent transition-all"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#b3b3b3] mb-2">
                  Content *
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your announcement... (Links will be automatically clickable)"
                  rows="6"
                  className="w-full px-4 py-2 bg-(--bg-primary) border border-[#2a2a2a] text-white placeholder-[#808080] rounded-lg focus:ring-2 focus:ring-white focus:border-transparent transition-all"
                  required
                />
                <p className="mt-1 text-xs text-[#808080] font-light">
                  Tip: Paste URLs and they will become clickable links
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAnnouncementModal(false)
                    setTitle('')
                    setContent('')
                    setError('')
                  }}
                  className="flex-1 px-4 py-2 border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1f1f1f] text-white rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-white hover:bg-[#e0e0e0] text-black rounded-lg font-semibold transition-all disabled:bg-[#1a1a1a] disabled:text-[#808080]"
                >
                  {loading ? 'Posting...' : 'Post Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Class Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#151515] border border-[#2a2a2a] rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-semibold text-white mb-4 tracking-tight">Join Class</h2>
            <form onSubmit={handleJoinClass}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#b3b3b3] mb-2">
                  Class Code *
                </label>
                <input
                  type="text"
                  value={joinClassCode}
                  onChange={(e) => setJoinClassCode(e.target.value.toUpperCase())}
                  placeholder="Enter 6-digit code"
                  maxLength="6"
                  className="w-full px-4 py-2 bg-(--bg-primary) border border-[#2a2a2a] text-white placeholder-[#808080] rounded-lg focus:ring-2 focus:ring-white focus:border-transparent text-center text-2xl font-mono tracking-widest transition-all"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowJoinModal(false)
                    setJoinClassCode('')
                    setError('')
                  }}
                  className="flex-1 px-4 py-2 border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1f1f1f] text-white rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-white hover:bg-[#e0e0e0] text-black rounded-lg font-semibold transition-all disabled:bg-[#1a1a1a] disabled:text-[#808080]"
                >
                  {loading ? 'Joining...' : 'Join'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark Attendance Modal (for students and teachers marking their own) */}
      {showAttendanceModal && (isStudent || isTeacher) && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#151515] border border-[#2a2a2a] rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-semibold text-white mb-4 tracking-tight">Mark My Attendance</h2>
            <p className="text-sm text-[#b3b3b3] mb-6 font-light">
              Date: {new Date().toLocaleDateString()}
            </p>
            <form onSubmit={handleMarkAttendance}>
              <div className="mb-6 space-y-3">
                <button
                  type="button"
                  onClick={() => setSelectedStatus('offline-present')}
                  className={`w-full p-4 rounded-lg border-2 transition-all ${
                    selectedStatus === 'offline-present'
                      ? 'border-white bg-[#1a1a1a] text-white'
                      : 'border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1f1f1f] text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🟢</span>
                    <div className="text-left">
                      <div className="font-semibold">Offline Present</div>
                      <div className="text-sm text-[#b3b3b3] font-light">Physically present in class</div>
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStatus('online-present')}
                  className={`w-full p-4 rounded-lg border-2 transition-all ${
                    selectedStatus === 'online-present'
                      ? 'border-white bg-[#1a1a1a] text-white'
                      : 'border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1f1f1f] text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🟡</span>
                    <div className="text-left">
                      <div className="font-semibold">Online Present</div>
                      <div className="text-sm text-[#b3b3b3] font-light">Attending online/virtually</div>
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStatus('absent')}
                  className={`w-full p-4 rounded-lg border-2 transition-all ${
                    selectedStatus === 'absent'
                      ? 'border-white bg-[#1a1a1a] text-white'
                      : 'border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1f1f1f] text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🔴</span>
                    <div className="text-left">
                      <div className="font-semibold">Absent</div>
                      <div className="text-sm text-[#b3b3b3] font-light">Not present</div>
                    </div>
                  </div>
                </button>
              </div>
              {error && (
                <div className="mb-4 p-3 bg-[#1a1a1a] border border-[#2a2a2a] text-white rounded-lg text-sm">
                  {error}
                </div>
              )}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAttendanceModal(false)
                    setError('')
                  }}
                  className="flex-1 px-4 py-2 border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1f1f1f] text-white rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !selectedStatus}
                  className="flex-1 px-4 py-2 bg-white hover:bg-[#e0e0e0] text-black rounded-lg font-semibold transition-all disabled:bg-[#1a1a1a] disabled:text-[#808080]"
                >
                  {loading ? 'Saving...' : 'Save Attendance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark Attendance for All Students Modal (for teachers) */}
      {showTeacherAttendanceModal && isTeacher && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-[#151515] border border-[#2a2a2a] rounded-xl shadow-2xl max-w-4xl w-full p-6 my-8">
            <h2 className="text-2xl font-semibold text-white mb-4 tracking-tight">Mark Attendance for All Students - {new Date().toLocaleDateString()}</h2>
            <form onSubmit={handleMarkAttendanceForAll}>
              <div className="mb-4 max-h-96 overflow-y-auto">
                {classData?.members && classData.members.length > 0 ? (
                  <div className="space-y-3">
                    {classData.members.map((member) => (
                      <div
                        key={member._id}
                        className="flex items-center justify-between p-4 border border-[#2a2a2a] rounded-lg bg-[#1a1a1a]"
                      >
                        <div className="flex-1">
                          <div className="font-semibold text-white">{member.name}</div>
                          <div className="text-sm text-[#b3b3b3] font-light">{member.email}</div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleAttendanceStatusChange(member._id, 'offline-present')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                              attendanceData[member._id] === 'offline-present'
                                ? 'bg-white text-black'
                                : 'bg-[#1a1a1a] border border-[#2a2a2a] text-white hover:bg-[#1f1f1f]'
                            }`}
                          >
                            🟢 Offline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAttendanceStatusChange(member._id, 'online-present')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                              attendanceData[member._id] === 'online-present'
                                ? 'bg-white text-black'
                                : 'bg-[#1a1a1a] border border-[#2a2a2a] text-white hover:bg-[#1f1f1f]'
                            }`}
                          >
                            🟡 Online
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAttendanceStatusChange(member._id, 'absent')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                              attendanceData[member._id] === 'absent'
                                ? 'bg-white text-black'
                                : 'bg-[#1a1a1a] border border-[#2a2a2a] text-white hover:bg-[#1f1f1f]'
                            }`}
                          >
                            🔴 Absent
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#b3b3b3] text-center py-4 font-light">No students in this class</p>
                )}
              </div>
              {error && (
                <div className="mb-4 p-3 bg-[#1a1a1a] border border-[#2a2a2a] text-white rounded-lg text-sm">
                  {error}
                </div>
              )}
              <div className="flex gap-3 pt-4 border-t border-[#2a2a2a]">
                <button
                  type="button"
                  onClick={() => {
                    setShowTeacherAttendanceModal(false)
                    setError('')
                  }}
                  className="flex-1 px-4 py-2 border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1f1f1f] text-white rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-white hover:bg-[#e0e0e0] text-black rounded-lg font-semibold transition-all disabled:bg-[#1a1a1a] disabled:text-[#808080]"
                >
                  {loading ? 'Saving...' : 'Save Attendance for All'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Action Button for Join */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setShowJoinModal(true)}
          className="bg-[#1a1a1a] hover:bg-[#1f1f1f] border border-[#2a2a2a] text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center w-14 h-14"
          title="Join Class"
        >
          <LogIn className="h-6 w-6" />
        </button>
      </div>
    </PageWrapper>
  )
}

export default ClassDetail
