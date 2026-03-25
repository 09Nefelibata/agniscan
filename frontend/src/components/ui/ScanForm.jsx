import { useState } from 'react'
import Alert from '../ui/Alert'
import Spinner from '../ui/Spinner'

const SCAN_TYPES = [
  { value: 'full',     label: 'Full Scan',          desc: 'Port scan + web vulnerability analysis' },
  { value: 'port_scan', label: 'Port Scan',          desc: 'Open ports and running services (Nmap)' },
  { value: 'web_vuln', label: 'Web Vulnerability',   desc: 'OWASP Top 10, XSS, SQLi (Nikto + ZAP)' },
]

export default function ScanForm({ onSubmit }) {
  const [target,   setTarget]   = useState('')
  const [scanType, setScanType] = useState('full')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = target.trim()
    if (!trimmed) { setError('Please enter a target URL or IP address.'); return }

    setError(null)
    setLoading(true)
    try {
      await onSubmit(trimmed, scanType)
      setTarget('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card p-6 animate-fade-in">
      <h2 className="font-mono font-bold text-white text-lg mb-1">New Scan</h2>
      <p className="text-sm text-gray-500 mb-6">
        Enter a target and select a scan type. Results appear in your dashboard as soon as the scan completes.
      </p>

      <div className="space-y-5">
        <Alert type="error" message={error} />

        {/* Target input */}
        <div>
          <label className="block font-mono text-xs text-gray-400 mb-1.5 uppercase tracking-wider">
            Target — URL or IP address
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. 192.168.1.1 or example.com"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            disabled={loading}
            autoFocus
          />
        </div>

        {/* Scan type selector */}
        <div>
          <label className="block font-mono text-xs text-gray-400 mb-2 uppercase tracking-wider">
            Scan Type
          </label>
          <div className="grid gap-2 sm:grid-cols-3">
            {SCAN_TYPES.map(({ value, label, desc }) => (
              <button
                key={value}
                type="button"
                onClick={() => setScanType(value)}
                className={`text-left p-3 rounded border transition-all duration-150 ${
                  scanType === value
                    ? 'border-brand-500 bg-brand-500/10 text-white'
                    : 'border-surface-500 text-gray-400 hover:border-surface-400'
                }`}
                disabled={loading}
              >
                <p className="font-mono text-sm font-medium">{label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || !target.trim()}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Spinner size="sm" />
              <span>Submitting scan…</span>
            </>
          ) : (
            <>
              <span>🔥</span>
              <span>Launch Scan</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
