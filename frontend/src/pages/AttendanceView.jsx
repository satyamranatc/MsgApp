import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Search, Calendar, Users, FileText, LogOut, Filter } from 'lucide-react'
import axios from 'axios'
import { API_BASE_URL } from '../config'
import { useAuth } from '../context/AuthContext'
import PageWrapper from '../components/PageWrapper'

const API_URL = API_BASE_URL

function AttendanceView() {
  const navigate = useNavigate()
  const { user, logout, isAdmin, isTeacher } = useAuth()
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [classes, setClasses] = useState([])
  const [allClasses, setAllClasses] = useState([]) // All classes for filtering
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  // Filters
  const [selectedTeacher, setSelectedTeacher] = useState('')
  const [selectedClass, setSelectedClass] = useState('')
  const [searchDate, setSearchDate] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [studentName, setStudentName] = useState('')
  const [teacherOrClassName, setTeacherOrClassName] = useState('')
  const [viewMode, setViewMode] = useState('table') // 'table' or 'report'

  useEffect(() => {
    if (!isAdmin && !isTeacher) {
      navigate('/classes')
      return
    }
    fetchAllClasses()
    fetchTeachers()
    fetchClasses()
    fetchAttendance()
  }, [isAdmin, isTeacher, navigate])

  // Filter classes when teacher is selected (live update)
  useEffect(() => {
    if (selectedTeacher) {
      const filtered = allClasses.filter(cls => 
        cls.createdBy?._id?.toString() === selectedTeacher || 
        cls.createdBy?.id?.toString() === selectedTeacher
      )
      setClasses(filtered)
      // Reset selected class if it's not in the filtered list
      if (selectedClass && !filtered.find(c => (c._id || c.id)?.toString() === selectedClass)) {
        setSelectedClass('')
      }
    } else {
      // Show all classes when no teacher is selected
      setClasses(allClasses)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTeacher, allClasses])

  const fetchAllClasses = async () => {
    try {
      const response = await axios.get(`${API_URL}/classes/all`)
      setAllClasses(Array.isArray(response.data) ? response.data : [])
      setClasses(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      console.error('Error fetching all classes:', err)
      setAllClasses([])
      setClasses([])
    }
  }

  const fetchTeachers = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/teachers`)
      setTeachers(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      console.error('Error fetching teachers:', err)
      setTeachers([])
    }
  }

  const fetchClasses = async () => {
    // This is kept for backward compatibility but fetchAllClasses is used instead
    // Classes are now filtered dynamically based on selectedTeacher
  }

  const fetchAttendance = async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (selectedClass) params.append('classId', selectedClass)
      if (searchDate) params.append('date', searchDate)
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)
      if (studentName) params.append('studentName', studentName)
      if (teacherOrClassName) params.append('teacherOrClassName', teacherOrClassName)

      const response = await axios.get(`${API_URL}/attendance/all?${params.toString()}`)
      setAttendanceRecords(response.data.records || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch attendance')
      setAttendanceRecords([])
    } finally {
      setLoading(false)
    }
  }

  const fetchReport = async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (selectedClass) params.append('classId', selectedClass)
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)

      const response = await axios.get(`${API_URL}/attendance/report?${params.toString()}`)
      setAttendanceRecords(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch report')
      setAttendanceRecords([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    if (viewMode === 'report') {
      fetchReport()
    } else {
      fetchAttendance()
    }
  }

  const clearFilters = () => {
    setSelectedTeacher('')
    setSelectedClass('')
    setSearchDate('')
    setStartDate('')
    setEndDate('')
    setStudentName('')
    setTeacherOrClassName('')
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getStatusBadge = (status) => {
    const badges = {
      'offline-present': 'bg-[#1a1a1a] text-white border-white',
      'online-present': 'bg-[#1a1a1a] text-white border-white',
      'absent': 'bg-[#1a1a1a] text-white border-[#2a2a2a]'
    }
    return badges[status] || 'bg-[#1a1a1a] text-white border-[#2a2a2a]'
  }

  const getStatusText = (status) => {
    const texts = {
      'offline-present': '🟢 Offline Present',
      'online-present': '🟡 Online Present',
      'absent': '🔴 Absent'
    }
    return texts[status] || status
  }

  if (!isAdmin && !isTeacher) {
    return null
  }

  return (
    <PageWrapper className="flex flex-col gap-10">
      <header className="flex flex-col gap-6 rounded-3xl border border-[#1a1a1a] bg-[#101012]/90 px-6 py-6 shadow-[0_0_40px_rgba(37,99,235,0.12)] backdrop-blur">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-5">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/classes')}
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#1a1a1a] bg-[#151517] text-white transition-all hover:border-white/30 hover:bg-[#1c1c20]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[#1a1a1a] bg-[#151517] text-white">
                <FileText className="h-6 w-6" />
              </span>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-[#7c7c7c]">Analytics</p>
              <h1 className="text-3xl font-semibold tracking-tight text-white">Attendance Overview</h1>
              <p className="mt-1 max-w-2xl text-sm font-light text-[#b3b3b3]">
                Review attendance patterns, filter by classes or instructors, and export insights for reporting.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-4 py-2 text-white">
              <Users className="h-4 w-4 text-[#b3b3b3]" />
              <span className="text-sm font-medium">{user?.name}</span>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-2xl border border-transparent px-4 py-2 text-sm font-medium text-[#b3b3b3] transition-all hover:border-[#1f1f1f] hover:bg-[#151517] hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-8">
        {error && (
          <div className="rounded-2xl border border-[#1f1f1f] bg-[#131315]/90 px-5 py-4 text-sm font-medium text-white shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
            {error}
          </div>
        )}

        <section className="flex flex-col gap-6 rounded-3xl border border-[#1f1f1f] bg-[#101012]/90 p-6 sm:p-8 shadow-[0_0_60px_rgba(59,130,246,0.08)]">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-white">
              <Filter className="h-5 w-5" />
              Filters
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setViewMode('table')
                  fetchAttendance()
                }}
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-semibold transition-all ${
                  viewMode === 'table'
                    ? 'border-transparent bg-white text-black'
                    : 'border-[#1f1f1f] bg-[#151517] text-white hover:border-white/30 hover:bg-[#1c1c20]'
                }`}
              >
                Table View
              </button>
              <button
                onClick={() => {
                  setViewMode('report')
                  fetchReport()
                }}
                className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-semibold transition-all ${
                  viewMode === 'report'
                    ? 'border-transparent bg-white text-black'
                    : 'border-[#1f1f1f] bg-[#151517] text-white hover:border-white/30 hover:bg-[#1c1c20]'
                }`}
              >
                Report View
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-[#b3b3b3]">
                <Users className="mr-1 inline h-4 w-4" />
                Teacher
              </label>
              <select
                value={selectedTeacher}
                onChange={(e) => setSelectedTeacher(e.target.value)}
                className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0d0d10] px-4 py-2 text-white focus:border-white focus:outline-none focus:ring-0"
              >
                <option value="">All Teachers</option>
                {teachers.map((teacher) => (
                  <option key={teacher._id || teacher.id} value={teacher._id || teacher.id}>
                    {teacher.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-[#b3b3b3]">
                <Users className="mr-1 inline h-4 w-4" />
                Class
                {selectedTeacher && (
                  <span className="ml-2 text-xs text-[#808080]">(filtered by teacher)</span>
                )}
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0d0d10] px-4 py-2 text-white focus:border-white focus:outline-none focus:ring-0"
              >
                <option value="">All Classes</option>
                {classes.map((cls) => (
                  <option key={cls._id || cls.id} value={cls._id || cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
              {selectedTeacher && classes.length === 0 && (
                <p className="text-xs font-light text-[#808080]">No classes found for this teacher</p>
              )}
            </div>

            {viewMode === 'table' ? (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[#b3b3b3]">
                  <Calendar className="mr-1 inline h-4 w-4" />
                  Date
                </label>
                <input
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0d0d10] px-4 py-2 text-white focus:border-white focus:outline-none focus:ring-0"
                />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#b3b3b3]">
                    <Calendar className="mr-1 inline h-4 w-4" />
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0d0d10] px-4 py-2 text-white focus:border-white focus:outline-none focus:ring-0"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#b3b3b3]">
                    <Calendar className="mr-1 inline h-4 w-4" />
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0d0d10] px-4 py-2 text-white focus:border-white focus:outline-none focus:ring-0"
                  />
                </div>
              </>
            )}

            {viewMode === 'table' && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-[#b3b3b3]">
                  <Search className="mr-1 inline h-4 w-4" />
                  Student Name
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Search by name or email"
                  className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0d0d10] px-4 py-2 text-white placeholder-[#808080] focus:border-white focus:outline-none focus:ring-0"
                />
              </div>
            )}
          </div>

          {viewMode === 'table' && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-[#b3b3b3]">
                <Search className="mr-1 inline h-4 w-4" />
                Teacher or Class Name
              </label>
              <input
                type="text"
                value={teacherOrClassName}
                onChange={(e) => setTeacherOrClassName(e.target.value)}
                placeholder="Search by teacher name or class name"
                className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0d0d10] px-4 py-2 text-white placeholder-[#808080] focus:border-white focus:outline-none focus:ring-0"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSearch}
              className="inline-flex items-center gap-2 rounded-2xl border border-transparent bg-white px-6 py-2.5 text-sm font-semibold text-black transition-all hover:bg-[#e0e0e0]"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:border-white/30 hover:bg-[#1c1c20]"
            >
              Clear
            </button>
          </div>
        </section>

        <section className="rounded-3xl border border-[#1f1f1f] bg-[#0f0f11]/90 p-6 sm:p-8 shadow-[0_0_70px_rgba(15,118,255,0.08)]">
          {loading ? (
            <div className="flex min-h-[200px] items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-white" />
            </div>
          ) : viewMode === 'table' ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-lg font-semibold tracking-tight text-white">
                  Attendance Records ({attendanceRecords.length})
                </h2>
              </div>
              {attendanceRecords.length === 0 ? (
                <p className="rounded-2xl border border-[#1f1f1f] bg-[#151517] px-6 py-8 text-center text-sm font-light text-[#b3b3b3]">
                  No attendance records found
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#1f1f1f] text-left text-sm text-white">
                        <th className="py-3 px-4 font-semibold">Date</th>
                        <th className="py-3 px-4 font-semibold">Student</th>
                        <th className="py-3 px-4 font-semibold">Class</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">Marked By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendanceRecords.map((record) => (
                        <tr key={record._id} className="border-b border-[#1a1a1a] text-sm text-white transition-colors hover:bg-[#151517]">
                          <td className="py-3 px-4 align-top">{formatDate(record.date)}</td>
                          <td className="py-3 px-4 align-top">
                            <div className="font-medium">{record.studentId?.name || 'Unknown'}</div>
                            <div className="text-xs font-light text-[#b3b3b3]">{record.studentId?.email}</div>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <div className="font-medium">{record.classId?.name || 'Unknown'}</div>
                            <div className="text-xs font-light text-[#b3b3b3]">{record.classId?.classCode}</div>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${getStatusBadge(record.status)}`}>
                              {getStatusText(record.status)}
                            </span>
                          </td>
                          <td className="py-3 px-4 align-top text-xs font-light text-[#b3b3b3]">
                            {record.markedBy?.name || 'Self'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold tracking-tight text-white">Attendance Report</h2>
              {attendanceRecords.statistics ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <div className="rounded-2xl border border-[#1f1f1f] bg-[#151517] p-4">
                      <div className="text-xs font-medium uppercase tracking-[0.2em] text-[#808080]">Total Records</div>
                      <div className="mt-2 text-2xl font-semibold text-white">{attendanceRecords.statistics.total}</div>
                    </div>
                    <div className="rounded-2xl border border-white/40 bg-[#151517] p-4">
                      <div className="text-xs font-medium uppercase tracking-[0.2em] text-[#808080]">Offline Present</div>
                      <div className="mt-2 text-2xl font-semibold text-white">{attendanceRecords.statistics.offlinePresent}</div>
                    </div>
                    <div className="rounded-2xl border border-white/40 bg-[#151517] p-4">
                      <div className="text-xs font-medium uppercase tracking-[0.2em] text-[#808080]">Online Present</div>
                      <div className="mt-2 text-2xl font-semibold text-white">{attendanceRecords.statistics.onlinePresent}</div>
                    </div>
                    <div className="rounded-2xl border border-[#1f1f1f] bg-[#151517] p-4">
                      <div className="text-xs font-medium uppercase tracking-[0.2em] text-[#808080]">Absent</div>
                      <div className="mt-2 text-2xl font-semibold text-white">{attendanceRecords.statistics.absent}</div>
                    </div>
                  </div>

                  {Object.keys(attendanceRecords.statistics.byClass).length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">By Class</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-[#1f1f1f] text-left text-xs text-[#b3b3b3]">
                              <th className="py-2 px-4 font-semibold text-white">Class</th>
                              <th className="py-2 px-4 text-center font-semibold text-white">Total</th>
                              <th className="py-2 px-4 text-center font-semibold text-white">Offline</th>
                              <th className="py-2 px-4 text-center font-semibold text-white">Online</th>
                              <th className="py-2 px-4 text-center font-semibold text-white">Absent</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(attendanceRecords.statistics.byClass).map(([className, stats]) => (
                              <tr key={className} className="border-b border-[#1a1a1a] text-xs text-white transition-colors hover:bg-[#151517]">
                                <td className="py-2 px-4 font-medium">{className}</td>
                                <td className="py-2 px-4 text-center">{stats.total}</td>
                                <td className="py-2 px-4 text-center">{stats.offlinePresent}</td>
                                <td className="py-2 px-4 text-center">{stats.onlinePresent}</td>
                                <td className="py-2 px-4 text-center">{stats.absent}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {Object.keys(attendanceRecords.statistics.byStudent).length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">By Student</h3>
                      <div className="max-h-96 overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-[#1f1f1f] text-left text-xs text-[#b3b3b3]">
                              <th className="py-2 px-4 font-semibold text-white">Student</th>
                              <th className="py-2 px-4 text-center font-semibold text-white">Total</th>
                              <th className="py-2 px-4 text-center font-semibold text-white">Offline</th>
                              <th className="py-2 px-4 text-center font-semibold text-white">Online</th>
                              <th className="py-2 px-4 text-center font-semibold text-white">Absent</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(attendanceRecords.statistics.byStudent).map(([studentName, stats]) => (
                              <tr key={studentName} className="border-b border-[#1a1a1a] text-xs text-white transition-colors hover:bg-[#151517]">
                                <td className="py-2 px-4 font-medium">{studentName}</td>
                                <td className="py-2 px-4 text-center">{stats.total}</td>
                                <td className="py-2 px-4 text-center">{stats.offlinePresent}</td>
                                <td className="py-2 px-4 text-center">{stats.onlinePresent}</td>
                                <td className="py-2 px-4 text-center">{stats.absent}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="rounded-2xl border border-[#1f1f1f] bg-[#151517] px-6 py-8 text-center text-sm font-light text-[#b3b3b3]">
                  No report data available
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </PageWrapper>
  )
}

export default AttendanceView

