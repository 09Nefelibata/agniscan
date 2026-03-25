const STATUS_STYLES = {
  pending:   'bg-gray-500/15 text-gray-400 border border-gray-500/30',
  running:   'bg-brand-500/15 text-brand-400 border border-brand-500/30',
  completed: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  failed:    'bg-red-500/15 text-red-400 border border-red-500/30',
}

const STATUS_DOTS = {
  pending:   'bg-gray-400',
  running:   'bg-brand-400 animate-pulse',
  completed: 'bg-emerald-400',
  failed:    'bg-red-400',
}

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.pending
  const dot   = STATUS_DOTS[status]  || STATUS_DOTS.pending
  return (
    <span className={`badge ${style}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  )
}
