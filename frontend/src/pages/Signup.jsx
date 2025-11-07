import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { GraduationCap, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import PageWrapper from '../components/PageWrapper'

function Signup() {
  const navigate = useNavigate()
  const { signup } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    const result = await signup(name, email, password)
    
    if (result.success) {
      navigate('/classes')
    } else {
      setError(result.error)
    }
    
    setLoading(false)
  }

  return (
    <PageWrapper className="flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center">
      <div className="w-full max-w-md space-y-8">
        <div className="space-y-4 text-center">
          <div className="flex justify-center">
            <span className="grid h-16 w-16 place-items-center rounded-3xl border border-[#1f1f1f] bg-[#151517] text-white">
              <GraduationCap className="h-8 w-8" />
            </span>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Create Account</h1>
            <p className="text-sm font-light text-[#b3b3b3]">Sign up to get started</p>
          </div>
        </div>

        <div className="rounded-3xl border border-[#1f1f1f] bg-[#101012]/90 p-6 sm:p-8 shadow-[0_0_45px_rgba(168,85,247,0.08)]">
          {error && (
            <div className="mb-6 rounded-2xl border border-[#1f1f1f] bg-[#151517] px-4 py-3 text-sm font-medium text-white">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#b3b3b3]">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0a0a0d] px-4 py-3 text-white placeholder-[#808080] transition-all focus:border-white focus:outline-none focus:ring-0"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#b3b3b3]">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0a0a0d] px-4 py-3 text-white placeholder-[#808080] transition-all focus:border-white focus:outline-none focus:ring-0"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#b3b3b3]">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password (min 6 characters)"
                className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0a0a0d] px-4 py-3 text-white placeholder-[#808080] transition-all focus:border-white focus:outline-none focus:ring-0"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#b3b3b3]">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="w-full rounded-2xl border border-[#1f1f1f] bg-[#0a0a0d] px-4 py-3 text-white placeholder-[#808080] transition-all focus:border-white focus:outline-none focus:ring-0"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-transparent bg-white px-4 py-3 text-sm font-semibold text-black transition-all hover:bg-[#e0e0e0] disabled:border-[#1f1f1f] disabled:bg-[#1a1a1a] disabled:text-[#808080]"
            >
              <UserPlus className="h-5 w-5" />
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-[#b3b3b3]">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-white transition-colors hover:text-[#e0e0e0]">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}

export default Signup



