import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useScans } from '../hooks/useScans'
import AppLayout from '../components/layout/AppLayout'
import ScanCard from '../components/ui/ScanCard'
import Spinner from '../components/ui/Spinner'
import Alert from '../components/ui/Alert'

function StatBox({ label, value, color }) {
  return (
    <div className="card p-4">
      <p className="font-mono text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`font-mono text-3xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

export default function DashboardPage() {
  const { user }                             = useAuth()
  const { scans, loading, error, fetchScans } = useScans()

  useEffect(() => { fetchScans() }, [fetchScans])

  const stats = {
    total:     scans.length,
    completed: scans.filter((s) => s.status === 'completed').length,
    running:   scans.filter((s) => s.status === 'running' || s.status === 'pending').length,
    failed:    scans.filter((s) => s.status === 'failed').length,
  }

  return (
    <AppLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-mono font-bold text-2xl text-white">
            Dashboard
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Welcome back{user?.full_name ? `, ${user.full_name}` : ''}.
          </p>
        </div>
        <Link to="/scan" className="btn-primary">
          + New Scan
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatBox label="Total Scans"  value={stats.total}     color="text-white" />
        <StatBox label="Completed"    value={stats.completed}  color="text-emerald-400" />
        <StatBox label="In Progress"  value={stats.running}    color="text-brand-400" />
        <StatBox label="Failed"       value={stats.failed}     color="text-red-400" />
      </div>

      {/* Scan list */}
      <div>
        <h2 className="font-mono font-semibold text-white mb-4">Recent Scans</h2>

        {loading && (
          <div className="flex items-center justify-center py-16">
            <Spinner size="lg" />
          </div>
        )}

        {!loading && error && <Alert type="error" message={error} />}

        {!loading && !error && scans.length === 0 && (
          <div className="card p-12 text-center">
            <div className="text-4xl mb-3">🔍</div>
            <p className="font-mono text-gray-400 mb-2">No scans yet</p>
            <p className="text-sm text-gray-600 mb-5">Run your first vulnerability scan to get started.</p>
            <Link to="/scan" className="btn-primary inline-block">
              Launch First Scan
            </Link>
          </div>
        )}

        {!loading && !error && scans.length > 0 && (
          <div className="space-y-2">
            {scans.map((scan) => (
              <ScanCard key={scan.id} scan={scan} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
