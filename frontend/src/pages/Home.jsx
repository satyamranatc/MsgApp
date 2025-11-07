import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap, Plus, LogIn, User, LogOut } from 'lucide-react'
import axios from 'axios'
import { API_BASE_URL } from '../config'
import { useAuth } from '../context/AuthContext'
import PageWrapper from '../components/PageWrapper'

const API_URL = API_BASE_URL

function Home() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [className, setClassName] = useState('')
  const [description, setDescription] = useState('')
  const [classCode, setClassCode] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const response = await axios.get(`${API_URL}/classes/my-classes`)
      setClasses(response.data)
      // If user has classes, redirect to classes page
      if (response.data.length > 0) {
        navigate('/classes')
      }
    } catch (err) {
      console.error('Error fetching classes:', err)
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
      navigate(`/class/${response.data._id}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to join class')
    }
  }

  // Show loading state while checking classes
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-(--bg-primary)">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    )
  }

  // Only show home page if user has no classes
  if (classes.length > 0) {
    return null // Will redirect to classes
  }

  return (
    <PageWrapper className="max-w-4xl">
      <div className="flex flex-col gap-10">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#1a1a1a] bg-[#101012]/90 px-6 py-5 shadow-[0_0_40px_rgba(59,130,246,0.08)] backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border border-[#1a1a1a] bg-[#151517] text-white">
              <User className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#7c7c7c]">Signed in as</p>
              <span className="text-lg font-semibold text-white">{user?.name}</span>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-2xl border border-transparent bg-[#131315] px-5 py-2.5 text-[#d1d5db] transition-all hover:border-[#1f1f1f] hover:bg-[#1b1b1d] hover:text-white"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </header>

        <section className="rounded-3xl border border-[#1a1a1a] bg-[#0f0f11]/90 px-10 py-12 text-center shadow-[0_0_70px_rgba(168,85,247,0.08)]">
          <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-3xl border border-[#1a1a1a] bg-[#141416] shadow-inner">
            <GraduationCap className="h-14 w-14 text-white" />
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Classroom App</h1>
          <p className="mt-4 text-lg font-light text-[#c7c7c7] sm:text-xl">
            Create classes, share announcements, and collaborate with your students
          </p>
        </section>

        {error && (
          <div className="rounded-2xl border border-[#1f1f1f] bg-[#131315]/90 px-5 py-4 text-sm font-medium text-white shadow-[0_15px_60px_rgba(0,0,0,0.25)]">
            {error}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="group flex h-full flex-col items-start gap-4 rounded-2xl border border-transparent bg-white px-8 py-8 text-left text-black shadow-[0_18px_50px_rgba(255,255,255,0.12)] transition-all hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(255,255,255,0.18)]"
          >
            <span className="rounded-xl bg-black/5 p-3">
              <Plus className="h-8 w-8" />
            </span>
            <div>
              <span className="text-2xl font-semibold">Create Class</span>
              <p className="mt-2 text-sm text-black/70">Launch a new classroom experience.</p>
            </div>
          </button>

          <button
            onClick={() => setShowJoinModal(true)}
            className="flex h-full flex-col items-start gap-4 rounded-2xl border border-[#1f1f1f] bg-[#121214]/90 px-8 py-8 text-left text-white shadow-[0_18px_60px_rgba(59,130,246,0.18)] transition-all hover:-translate-y-1 hover:border-white/40 hover:shadow-[0_24px_72px_rgba(37,99,235,0.25)]"
          >
            <span className="rounded-xl border border-[#1f1f1f] bg-[#0b0b0d] p-3">
              <LogIn className="h-8 w-8" />
            </span>
            <div>
              <span className="text-2xl font-semibold">Join Class</span>
              <p className="mt-2 text-sm text-[#d1d1d1]">Use a class code to get started right away.</p>
            </div>
          </button>
        </div>

        <div>
          <button
            onClick={() => navigate('/classes')}
            className="inline-flex items-center gap-2 rounded-full border border-[#1a1a1a] bg-[#111113]/90 px-6 py-3 text-sm font-semibold text-white transition-all hover:border-white/30 hover:bg-[#18181a]"
          >
            View My Classes
            <span className="text-base">→</span>
          </button>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#1f1f1f] bg-[#0f0f11]/95 p-6 shadow-[0_35px_120px_rgba(0,0,0,0.45)] backdrop-blur">
            <h2 className="mb-4 text-2xl font-semibold tracking-tight text-white">Create New Class</h2>
            <form onSubmit={handleCreateClass}>
              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-[#b3b3b3]">
                  Class Name *
                </label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="e.g., Mathematics 101"
                  className="w-full rounded-xl border border-[#1f1f1f] bg-[#090909] px-4 py-3 text-white placeholder-[#808080] transition-all focus:border-white focus:outline-none focus:ring-0"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-[#b3b3b3]">
                  Description (optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add a description for your class"
                  rows="3"
                  className="w-full rounded-xl border border-[#1f1f1f] bg-[#090909] px-4 py-3 text-white placeholder-[#808080] transition-all focus:border-white focus:outline-none focus:ring-0"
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
                  className="flex-1 rounded-xl border border-[#1f1f1f] bg-[#151517] px-4 py-3 text-white transition-all hover:bg-[#1c1c20]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-xl bg-white px-4 py-3 font-semibold text-black transition-all hover:bg-[#e9e9e9] disabled:bg-[#1b1b1f] disabled:text-[#808080]"
                >
                  {loading ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#1f1f1f] bg-[#0f0f11]/95 p-6 shadow-[0_35px_120px_rgba(0,0,0,0.45)] backdrop-blur">
            <h2 className="mb-4 text-2xl font-semibold tracking-tight text-white">Join Class</h2>
            <form onSubmit={handleJoinClass}>
              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-[#b3b3b3]">
                  Class Code *
                </label>
                <input
                  type="text"
                  value={classCode}
                  onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                  placeholder="Enter 6-digit code"
                  maxLength="6"
                  className="w-full rounded-xl border border-[#1f1f1f] bg-[#090909] px-4 py-3 text-center text-2xl font-mono tracking-[0.6em] text-white placeholder-[#808080] transition-all focus:border-white focus:outline-none focus:ring-0"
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
                  className="flex-1 rounded-xl border border-[#1f1f1f] bg-[#151517] px-4 py-3 text-white transition-all hover:bg-[#1c1c20]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-xl bg-white px-4 py-3 font-semibold text-black transition-all hover:bg-[#e9e9e9] disabled:bg-[#1b1b1f] disabled:text-[#808080]"
                >
                  {loading ? 'Joining...' : 'Join'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageWrapper>
  )
}

export default Home

