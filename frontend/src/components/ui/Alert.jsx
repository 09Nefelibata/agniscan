export default function Alert({ type = 'error', message }) {
  if (!message) return null

  const styles = {
    error:   'bg-red-500/10 border-red-500/30 text-red-400',
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    info:    'bg-blue-500/10 border-blue-500/30 text-blue-400',
  }

  const icons = {
    error:   '✕',
    success: '✓',
    info:    'ℹ',
  }

  return (
    <div className={`flex items-start gap-3 p-3 rounded border font-mono text-sm ${styles[type]}`}>
      <span className="font-bold mt-0.5">{icons[type]}</span>
      <span>{message}</span>
    </div>
  )
}
