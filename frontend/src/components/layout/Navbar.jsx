import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/scan', label: 'New Scan' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-surface-600 bg-surface-900/90 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2 group">
          <span className="text-xl">🔥</span>
          <span className="font-mono font-bold text-white tracking-tight">
            Agni<span className="text-brand-500">Scan</span>
          </span>
        </Link>

        {/* Nav links */}
        {user && (
          <nav className="hidden sm:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-3 py-1.5 rounded font-mono text-sm transition-colors duration-150 ${
                  pathname === to
                    ? 'text-brand-400 bg-brand-500/10'
                    : 'text-gray-400 hover:text-gray-100 hover:bg-surface-700'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}

        {/* User menu */}
        {user && (
          <div className="flex items-center gap-3">
            <span className="hidden sm:block font-mono text-xs text-gray-500 truncate max-w-[160px]">
              {user.email}
            </span>
            <button onClick={handleLogout} className="btn-ghost text-sm py-1.5 px-3">
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
