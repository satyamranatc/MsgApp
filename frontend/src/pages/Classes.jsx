import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap, Plus, LogIn, User, LogOut, Shield, FileText } from 'lucide-react'
import axios from 'axios'
import { API_BASE_URL } from '../config'
import { useAuth } from '../context/AuthContext'
import PageWrapper from '../components/PageWrapper'

const API_URL = API_BASE_URL

function Classes() {
  const navigate = useNavigate()
  const { user, logout, isAdmin, isTeacher, isStudent } = useAuth()
  const [classes, setClasses] = useState([])
  const [createdClasses, setCreatedClasses] = useState([])
  const [joinedClasses, setJoinedClasses] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [className, setClassName] = useState('')
  const [description, setDescription] = useState('')
  const [classCode, setClassCode] = useState('')

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await axios.get(`${API_URL}/classes/my-classes`)
      // Handle new response format
      if (response.data.all) {
        setClasses(response.data.all)
        setCreatedClasses(response.data.created || [])
        setJoinedClasses(response.data.joined || [])
      } else {
        // Fallback for old format
        setClasses(response.data)
        setCreatedClasses(response.data.filter(c => c.createdBy?._id === user?.id))
        setJoinedClasses(response.data.filter(c => c.createdBy?._id !== user?.id))
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch classes')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateClass = async (e) => {
    e.preventDefault()
    if (!className) {
      setError('Please enter a class name')
      return
    }

    setError('')

    try {
      const response = await axios.post(`${API_URL}/classes/create`, {
        name: className,
        description
      })

      setShowCreateModal(false)
      setClassName('')
      setDescription('')
      fetchClasses()
      navigate(`/class/${response.data._id}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create class')
    }
  }

  const handleJoinClass = async (e) => {
    e.preventDefault()
    if (!classCode) {
      setError('Please enter a class code')
      return
    }

    setError('')

    try {
      const response = await axios.post(`${API_URL}/classes/join`, {
        classCode: classCode.toUpperCase()
      })

      setShowJoinModal(false)
      setClassCode('')
      fetchClasses()
      navigate(`/class/${response.data._id}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to join class')
    }
  }

  return (
    <PageWrapper className="flex flex-col gap-10">
      <header className="flex flex-col gap-6 rounded-3xl border border-[#1a1a1a] bg-[#101012]/90 px-6 py-6 shadow-[0_0_40px_rgba(37,99,235,0.12)] backdrop-blur md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#1a1a1a] bg-[#151517] text-white">
            <GraduationCap className="h-7 w-7" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#7c7c7c]">Dashboard</p>
            <h1 className="text-3xl font-semibold tracking-tight text-white">My Classes</h1>
            <p className="mt-1 text-sm text-[#b3b3b3] font-light">
              Review the classes you manage and the ones you are part of.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {(isAdmin || isTeacher) && (
              <button
                onClick={() => navigate('/attendance')}
                className="inline-flex items-center gap-2 rounded-2xl border border-transparent bg-white px-4 py-2.5 text-sm font-semibold text-black transition-all hover:bg-[#e0e0e0]"
              >
                <FileText className="h-4 w-4" />
                Attendance View
              </button>
            )}
            {isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#131315] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:border-white/30 hover:bg-[#1b1b1d]"
              >
                <Shield className="h-4 w-4" />
                Admin Panel
              </button>
            )}
            {(isTeacher || isAdmin) && (
              <button
                onClick={() => {
                  setShowCreateModal(true)
                  setShowJoinModal(false)
                }}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:border-white/30 hover:bg-[#1b1b1d]"
              >
                <Plus className="h-4 w-4" />
                New Class
              </button>
            )}
            <button
              onClick={() => {
                setShowJoinModal(true)
                setShowCreateModal(false)
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#111113]/90 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:border-white/30 hover:bg-[#18181a]"
            >
              <LogIn className="h-4 w-4" />
              Join Class
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-4 py-2 text-white">
              <User className="h-4 w-4 text-[#b3b3b3]" />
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

      <div className="flex flex-col gap-10">
        {error && (
          <div className="rounded-2xl border border-[#1f1f1f] bg-[#131315]/90 px-5 py-4 text-sm font-medium text-white shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center rounded-3xl border border-[#1a1a1a] bg-[#101012]/90">
            <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-white" />
          </div>
        ) : classes.length === 0 ? (
          <div className="grid gap-6 rounded-3xl border border-[#1a1a1a] bg-[#101012]/90 px-8 py-12 text-center shadow-[0_0_60px_rgba(15,118,255,0.08)]">
            <GraduationCap className="mx-auto h-16 w-16 text-white/20" />
            <div className="space-y-3">
              <h2 className="text-2xl font-semibold tracking-tight text-white">No classes yet</h2>
              <p className="text-sm font-light text-[#b3b3b3]">
                Create a class to get started or join one with a code that was shared with you.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {(isTeacher || isAdmin) && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-transparent bg-white px-6 py-3 font-semibold text-black transition-all hover:bg-[#e0e0e0]"
                >
                  <Plus className="h-4 w-4" />
                  Create Class
                </button>
              )}
              <button
                onClick={() => setShowJoinModal(true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#1f1f1f] bg-[#111113]/90 px-6 py-3 font-semibold text-white transition-all hover:border-white/30 hover:bg-[#18181a]"
              >
                <LogIn className="h-4 w-4" />
                Join Class
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {(isTeacher || isAdmin) && createdClasses.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold tracking-tight text-white">My Created Classes</h2>
                  <span className="text-sm font-medium text-[#7c7c7c]">{createdClasses.length} class(es)</span>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {createdClasses.map((classItem) => (
                    <button
                      key={classItem._id}
                      onClick={() => navigate(`/class/${classItem._id}`)}
                      className="group flex h-full flex-col gap-4 rounded-2xl border border-[#1f1f1f] bg-[#111113]/90 p-6 text-left transition-all hover:-translate-y-1 hover:border-white/30 hover:bg-[#18181a]"
                    >
                      <div className="flex items-start justify-between">
                        <span className="grid h-12 w-12 place-items-center rounded-xl border border-[#1f1f1f] bg-[#151517] text-white">
                          <GraduationCap className="h-6 w-6" />
                        </span>
                        <span className="rounded-lg border border-[#1f1f1f] bg-[#151517] px-3 py-1 text-xs font-mono text-white">
                          {classItem.classCode}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold tracking-tight text-white">{classItem.name}</h3>
                        {classItem.description && (
                          <p className="text-sm font-light text-[#b3b3b3] line-clamp-2">{classItem.description}</p>
                        )}
                      </div>
                      <div className="mt-auto flex items-center justify-between text-xs text-[#b3b3b3]">
                        <span className="font-medium text-white">Created by you</span>
                        <span>{classItem.members?.length || 0} member(s)</span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {joinedClasses.length > 0 && (
              <section className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold tracking-tight text-white">Joined Classes</h2>
                  <span className="text-sm font-medium text-[#7c7c7c]">{joinedClasses.length} class(es)</span>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {joinedClasses.map((classItem) => (
                    <button
                      key={classItem._id}
                      onClick={() => navigate(`/class/${classItem._id}`)}
                      className="group flex h-full flex-col gap-4 rounded-2xl border border-[#1f1f1f] bg-[#0f0f11]/90 p-6 text-left transition-all hover:-translate-y-1 hover:border-white/30 hover:bg-[#171719]"
                    >
                      <div className=" flex items-start justify-between">
                        <span className=" grid h-12 w-12 place-items-center rounded-xl border border-[#1f1f1f] bg-[#131315] text-white">
                          <GraduationCap className="h-6 w-6" />
                        </span>
                        <span className="rounded-lg border border-[#1f1f1f] bg-[#131315] px-3 py-1 text-xs font-mono text-white">
                          {classItem.classCode}
                        </span>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold tracking-tight text-white">{classItem.name}</h3>
                        {classItem.description && (
                          <p className="text-sm font-light text-[#b3b3b3] line-clamp-2">{classItem.description}</p>
                        )}
                      </div>
                      <div className="mt-auto text-xs font-light text-[#b3b3b3]">
                        {classItem.members?.length || 0} member(s)
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
          {(isTeacher || isAdmin) && (
            <button
              onClick={() => {
                setShowCreateModal(true)
                setShowJoinModal(false)
              }}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-transparent bg-white text-black shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#e0e0e0] hover:shadow-xl"
              title="Create Class"
            >
              <Plus className="h-5 w-5" />
            </button>
          )}
          <button
            onClick={() => {
              setShowJoinModal(true)
              setShowCreateModal(false)
            }}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#1f1f1f] bg-[#111113]/90 text-white shadow-lg transition-all hover:-translate-y-0.5 hover:border-white/30 hover:bg-[#18181a] hover:shadow-xl"
            title="Join Class"
          >
            <LogIn className="h-5 w-5" />
          </button>
        </div>

        {/* Create Class Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50">
            <div className="bg-[#151515] border border-[#2a2a2a] rounded-xl shadow-2xl max-w-md w-full p-6">
              <h2 className="text-2xl font-semibold text-white mb-4 tracking-tight">Create New Class</h2>
              <form onSubmit={handleCreateClass}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-[#b3b3b3] mb-2">
                    Class Name *
                  </label>
                  <input
                    type="text"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="e.g., Mathematics 101"
                    className="w-full px-4 py-2 bg-(--bg-primary) border border-[#2a2a2a] text-white placeholder-[#808080] rounded-lg focus:ring-2 focus:ring-white focus:border-transparent transition-all"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-[#b3b3b3] mb-2">
                    Description (optional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add a description for your class"
                    rows="3"
                    className="w-full px-4 py-2 bg-(--bg-primary) border border-[#2a2a2a] text-white placeholder-[#808080] rounded-lg focus:ring-2 focus:ring-white focus:border-transparent transition-all"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false)
                      setClassName('')
                      setDescription('')
                      setError('')
                    }}
                    className="flex-1 px-4 py-2 border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1f1f1f] text-white rounded-lg transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-white hover:bg-[#e0e0e0] text-black rounded-lg font-semibold transition-all"
                  >
                    Create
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
                    value={classCode}
                    onChange={(e) => setClassCode(e.target.value.toUpperCase())}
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
                      setClassCode('')
                      setError('')
                    }}
                    className="flex-1 px-4 py-2 border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#1f1f1f] text-white rounded-lg transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-white hover:bg-[#e0e0e0] text-black rounded-lg font-semibold transition-all"
                  >
                    Join
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  )
}

export default Classes

