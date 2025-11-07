import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, UserPlus, Users, GraduationCap, LogOut, Shield } from 'lucide-react'
import axios from 'axios'
import { API_BASE_URL } from '../config'
import { useAuth } from '../context/AuthContext'
import PageWrapper from '../components/PageWrapper'

const API_URL = API_BASE_URL

function AdminPanel() {
  const navigate = useNavigate()
  const { user, logout, isAdmin } = useAuth()
  const [teachers, setTeachers] = useState([])
  const [students, setStudents] = useState([])
  const [showCreateTeacherModal, setShowCreateTeacherModal] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAdmin) {
      navigate('/classes')
      return
    }
    fetchTeachers()
    fetchStudents()
  }, [isAdmin, navigate])

  const fetchTeachers = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/teachers`)
      setTeachers(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch teachers')
    }
  }

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/students`)
      setStudents(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch students')
    }
  }

  const handleCreateTeacher = async (e) => {
    e.preventDefault()
    if (!name || !email || !password) {
      setError('Please fill in all fields')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    setError('')

    try {
      await axios.post(`${API_URL}/admin/create-teacher`, {
        name,
        email,
        password
      })

      setShowCreateTeacherModal(false)
      setName('')
      setEmail('')
      setPassword('')
      fetchTeachers()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create teacher')
    } finally {
      setLoading(false)
    }
  }

  if (!isAdmin) {
    return null
  }

  return (
    <PageWrapper className="flex flex-col gap-10">
      <header className="flex flex-col gap-6 rounded-3xl border border-[#1a1a1a] bg-[#101012]/90 px-6 py-6 shadow-[0_0_40px_rgba(45,212,191,0.12)] backdrop-blur">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-5">
            <button
              onClick={() => navigate('/classes')}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#1a1a1a] bg-[#151517] text-white transition-all hover:border-white/30 hover:bg-[#1c1c20]"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-[#7c7c7c]">Administration</p>
              <h1 className="text-3xl font-semibold tracking-tight text-white">Admin Panel</h1>
              <p className="mt-1 max-w-2xl text-sm font-light text-[#b3b3b3]">
                Manage teachers and students across your organization from one place.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-4 py-2 text-white">
              <GraduationCap className="h-4 w-4 text-[#b3b3b3]" />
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

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-5 rounded-3xl border border-[#1f1f1f] bg-[#101012]/90 p-6 sm:p-8 shadow-[0_0_50px_rgba(59,130,246,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[#1f1f1f] bg-[#151517] text-white">
                  <Users className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-white">Teachers</h2>
                  <p className="text-sm font-light text-[#b3b3b3]">Add and manage educator accounts.</p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateTeacherModal(true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-transparent bg-white px-4 py-2.5 text-sm font-semibold text-black transition-all hover:bg-[#e0e0e0]"
              >
                <UserPlus className="h-4 w-4" />
                Add Teacher
              </button>
            </div>
            {teachers.length === 0 ? (
              <div className="rounded-2xl border border-[#1f1f1f] bg-[#151517] px-5 py-6 text-center text-sm font-light text-[#b3b3b3]">
                No teachers yet
              </div>
            ) : (
              <div className="space-y-3">
                {teachers.map((teacher) => (
                  <div
                    key={teacher._id || teacher.id}
                    className="rounded-2xl border border-[#1f1f1f] bg-[#151517] px-5 py-4 transition-all hover:border-white/30 hover:bg-[#1c1c20]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-white">{teacher.name}</div>
                        <div className="text-xs font-light text-[#b3b3b3]">{teacher.email}</div>
                      </div>
                      <span className="rounded-xl border border-[#1f1f1f] bg-[#0c0c0e] px-3 py-1 text-xs font-medium text-white">
                        Teacher
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5 rounded-3xl border border-[#1f1f1f] bg-[#101012]/90 p-6 sm:p-8 shadow-[0_0_50px_rgba(168,85,247,0.08)]">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[#1f1f1f] bg-[#151517] text-white">
                <GraduationCap className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-white">Students</h2>
                <p className="text-sm font-light text-[#b3b3b3]">{students.length} registered learner(s)</p>
              </div>
            </div>
            {students.length === 0 ? (
              <div className="rounded-2xl border border-[#1f1f1f] bg-[#151517] px-5 py-6 text-center text-sm font-light text-[#b3b3b3]">
                No students yet
              </div>
            ) : (
              <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
                {students.map((student) => (
                  <div
                    key={student._id || student.id}
                    className="rounded-2xl border border-[#1f1f1f] bg-[#151517] px-5 py-4 transition-all hover:border-white/30 hover:bg-[#1c1c20]"
                  >
                    <div className="text-sm font-semibold text-white">{student.name}</div>
                    <div className="text-xs font-light text-[#b3b3b3]">{student.email}</div>
                    <div className="mt-1 text-xs font-medium text-white/70">Student</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Create Teacher Modal */}
      {showCreateTeacherModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#151515] border border-[#2a2a2a] rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-semibold text-white mb-4 tracking-tight">Create Teacher Account</h2>
            <form onSubmit={handleCreateTeacher}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#b3b3b3] mb-2">
                  Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Teacher name"
                  className="w-full px-4 py-2 bg-(--bg-primary) border border-[#2a2a2a] text-white placeholder-[#808080] rounded-lg focus:ring-2 focus:ring-white focus:border-transparent transition-all"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#b3b3b3] mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teacher@example.com"
                  className="w-full px-4 py-2 bg-(--bg-primary) border border-[#2a2a2a] text-white placeholder-[#808080] rounded-lg focus:ring-2 focus:ring-white focus:border-transparent transition-all"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#b3b3b3] mb-2">
                  Password *
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  minLength="6"
                  className="w-full px-4 py-2 bg-(--bg-primary) border border-[#2a2a2a] text-white placeholder-[#808080] rounded-lg focus:ring-2 focus:ring-white focus:border-transparent transition-all"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateTeacherModal(false)
                    setName('')
                    setEmail('')
                    setPassword('')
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
                  {loading ? 'Creating...' : 'Create Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageWrapper>
  )
}

export default AdminPanel

