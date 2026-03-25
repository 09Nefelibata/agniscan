import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { scansApi } from '../services/api'
import AppLayout from '../components/layout/AppLayout'
import StatusBadge from '../components/ui/StatusBadge'
import PortScanResults from '../components/ui/PortScanResults'
import WebVulnResults from '../components/ui/WebVulnResults'
import Spinner from '../components/ui/Spinner'
import Alert from '../components/ui/Alert'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

export default function ScanDetailPage() {
  const { id }              = useParams()
  const [scan, setScan]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  const fetchScan = useCallback(async () => {
    try {
      const data = await scansApi.get(Number(id))
      setScan(data)
      return data
    } catch (err) {
      setError(err.message)
    }
  }, [id])

  // Poll while pending/running
  useEffect(() => {
    let timer
    const poll = async () => {
      setLoading(true)
      const data = await fetchScan()
      setLoading(false)
      if (data && (data.status === 'pending' || data.status === 'running')) {
        timer = setTimeout(poll, 3000)
      }
    }
    poll()
    return () => clearTimeout(timer)
  }, [fetchScan])

  const isActive = scan?.status === 'pending' || scan?.status === 'running'

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back link */}
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 font-mono text-sm text-gray-500 hover:text-white transition-colors">
          ← Dashboard
        </Link>

        {loading && !scan && (
          <div className="flex items-center justify-center py-20">
            <Spinner size="lg" />
          </div>
        )}

        {error && <Alert type="error" message={error} />}

        {scan && (
          <>
            {/* Report header */}
            <div className={`card p-6 ${isActive ? 'relative overflow-hidden scan-running' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="font-mono font-bold text-xl text-white">{scan.target}</h1>
                    <StatusBadge status={scan.status} />
                  </div>
                  {scan.summary && (
                    <p className="text-sm text-gray-400 max-w-2xl">{scan.summary}</p>
                  )}
                  {isActive && (
                    <p className="font-mono text-xs text-brand-400 mt-2 flex items-center gap-2">
                      <Spinner size="sm" />
                      Scan in progress — auto-refreshing every 3 seconds…
                    </p>
                  )}
                </div>
                <div className="text-right font-mono text-xs text-gray-600 space-y-1">
                  <p>Report ID: <span className="text-white">#{scan.id}</span></p>
                  <p>Type: <span className="text-white capitalize">{scan.scan_type.replace('_', ' ')}</span></p>
                  <p>Started: <span className="text-white">{formatDate(scan.created_at)}</span></p>
                  {scan.completed_at && (
                    <p>Finished: <span className="text-white">{formatDate(scan.completed_at)}</span></p>
                  )}
                </div>
              </div>
            </div>

            {/* Error state */}
            {scan.status === 'failed' && scan.error_message && (
              <Alert type="error" message={`Scan failed: ${scan.error_message}`} />
            )}

            {/* Results */}
            {scan.status === 'completed' && scan.results && (
              <div className="space-y-6 animate-fade-in">
                {/* Full scan — both engines */}
                {scan.scan_type === 'full' && (
                  <>
                    <section className="card p-6 space-y-4">
                      <h2 className="font-mono font-semibold text-white flex items-center gap-2">
                        <span className="text-brand-400">▸</span> Port Scan Results
                      </h2>
                      <PortScanResults data={scan.results.port_scan} />
                    </section>
                    <section className="card p-6 space-y-4">
                      <h2 className="font-mono font-semibold text-white flex items-center gap-2">
                        <span className="text-brand-400">▸</span> Web Vulnerability Results
                      </h2>
                      <WebVulnResults data={scan.results.web_vuln} />
                    </section>
                  </>
                )}

                {/* Port-only scan */}
                {scan.scan_type === 'port_scan' && (
                  <section className="card p-6 space-y-4">
                    <h2 className="font-mono font-semibold text-white flex items-center gap-2">
                      <span className="text-brand-400">▸</span> Port Scan Results
                    </h2>
                    <PortScanResults data={scan.results} />
                  </section>
                )}

                {/* Web-vuln-only scan */}
                {scan.scan_type === 'web_vuln' && (
                  <section className="card p-6 space-y-4">
                    <h2 className="font-mono font-semibold text-white flex items-center gap-2">
                      <span className="text-brand-400">▸</span> Web Vulnerability Results
                    </h2>
                    <WebVulnResults data={scan.results} />
                  </section>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  )
}
