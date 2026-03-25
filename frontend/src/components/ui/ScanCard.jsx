import { Link } from 'react-router-dom'
import StatusBadge from '../ui/StatusBadge'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(undefined, {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default function ScanCard({ scan }) {
  return (
    <Link
      to={`/scan/${scan.id}`}
      className="card block p-4 hover:border-brand-500/50 transition-colors duration-150 animate-slide-up group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-sm text-brand-400 group-hover:text-brand-300 truncate">
            {scan.target}
          </p>
          {scan.summary && (
            <p className="mt-1 text-xs text-gray-500 line-clamp-1">{scan.summary}</p>
          )}
        </div>
        <div className="flex-shrink-0 flex flex-col items-end gap-1.5">
          <StatusBadge status={scan.status} />
          <span className="font-mono text-xs text-gray-600 capitalize">{scan.scan_type.replace('_', ' ')}</span>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-gray-600 font-mono">
        <span>ID #{scan.id}</span>
        <span>Started {formatDate(scan.created_at)}</span>
        {scan.completed_at && <span>Finished {formatDate(scan.completed_at)}</span>}
      </div>
    </Link>
  )
}
