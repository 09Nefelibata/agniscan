import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import ScanForm from '../components/ui/ScanForm'
import { useScans } from '../hooks/useScans'

export default function NewScanPage() {
  const { submitScan } = useScans()
  const navigate       = useNavigate()

  const handleSubmit = async (target, scan_type) => {
    const scan = await submitScan(target, scan_type)
    navigate(`/scan/${scan.id}`)
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="font-mono font-bold text-2xl text-white">Launch Scan</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Submit a target for vulnerability analysis. Each scan generates a unique report.
          </p>
        </div>

        <ScanForm onSubmit={handleSubmit} />

        {/* Info panel */}
        <div className="mt-6 card p-5 space-y-3">
          <h3 className="font-mono text-sm font-semibold text-white">Scan Engine Info</h3>
          <div className="space-y-2 text-sm text-gray-500">
            <div className="flex gap-3">
              <span className="text-brand-400 font-mono w-28 flex-shrink-0">Port Scan</span>
              <span>Nmap — discovers open ports, services, and versions</span>
            </div>
            <div className="flex gap-3">
              <span className="text-brand-400 font-mono w-28 flex-shrink-0">Web Vuln</span>
              <span>Nikto + OWASP ZAP — detects OWASP Top 10, headers, CVEs</span>
            </div>
            <div className="flex gap-3">
              <span className="text-brand-400 font-mono w-28 flex-shrink-0">Full Scan</span>
              <span>Both engines combined for comprehensive coverage</span>
            </div>
          </div>
          <p className="font-mono text-xs text-gray-600 pt-1 border-t border-surface-600">
            ⚠ Only scan systems you own or have explicit written permission to test.
          </p>
        </div>
      </div>
    </AppLayout>
  )
}
