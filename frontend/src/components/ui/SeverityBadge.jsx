const SEVERITY_STYLES = {
  CRITICAL: 'bg-red-500/15 text-red-400 border border-red-500/30',
  HIGH:     'bg-orange-500/15 text-orange-400 border border-orange-500/30',
  MEDIUM:   'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30',
  LOW:      'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  INFO:     'bg-gray-500/15 text-gray-400 border border-gray-500/30',
}

export default function SeverityBadge({ severity }) {
  const style = SEVERITY_STYLES[severity] || SEVERITY_STYLES.INFO
  return (
    <span className={`badge ${style}`}>
      {severity}
    </span>
  )
}
