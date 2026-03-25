import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Alert from '../components/ui/Alert'
import Spinner from '../components/ui/Spinner'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(#f97316 1px, transparent 1px), linear-gradient(90deg, #f97316 1px, transparent 1px)', backgroundSize: '40px 40px' }}
      />

      <div className="w-full max-w-sm space-y-6 relative animate-slide-up">
        {/* Logo */}
        <div className="text-center">
          <div className="text-5xl mb-3">🔥</div>
          <h1 className="font-mono font-bold text-2xl text-white">
            Agni<span className="text-brand-500">Scan</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1">Vulnerability Scanner Platform</p>
        </div>

        {/* Card */}
        <div className="card p-6 space-y-5">
          <h2 className="font-mono font-semibold text-white">Sign in</h2>
          <Alert type="error" message={error} />

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block font-mono text-xs text-gray-400 mb-1.5 uppercase tracking-wider">
                Email
              </label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                autoFocus
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-gray-400 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? <><Spinner size="sm" /><span>Signing in…</span></> : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-center font-mono text-sm text-gray-500">
          No account?{' '}
          <Link to="/register" className="text-brand-400 hover:text-brand-300 transition-colors">
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}
