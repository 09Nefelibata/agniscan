import { useState } from 'react'
import SeverityBadge from './SeverityBadge'

export default function WebVulnResults({ data }) {
  const [expanded, setExpanded] = useState(null)
  if (!data) return null

  const { severity_counts, findings, target_url, tool } = data

  const SEVERITY_ORDER = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO']

  return (
    <div className="space-y-4">
      {/* Header stats */}
      <div className="flex flex-wrap items-center gap-3 font-mono text-sm">
        <span className="text-gray-400">Tool: <span className="text-white">{tool}</span></span>
        <span className="text-gray-400">Target: <span className="text-brand-400">{target_url}</span></span>
      </div>

      {/* Severity counts */}
      <div className="grid grid-cols-5 gap-2">
        {SEVERITY_ORDER.map((sev) => (
          <div key={sev} className="card p-3 text-center">
            <p className="font-mono text-2xl font-bold text-white">{severity_counts[sev] || 0}</p>
            <SeverityBadge severity={sev} />
          </div>
        ))}
      </div>

      {/* Findings list */}
      <div className="space-y-2">
        {findings.map((f, i) => (
          <div key={i} className="card overflow-hidden">
            <button
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-surface-700/30 transition-colors"
              onClick={() => setExpanded(expanded === i ? null : i)}
            >
              <SeverityBadge severity={f.severity} />
              <span className="font-mono text-sm text-white flex-1">{f.title}</span>
              <span className="font-mono text-xs text-gray-600">{f.id}</span>
              <span className={`text-xs text-gray-500 transition-transform duration-200 ${expanded === i ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>

            {expanded === i && (
              <div className="px-4 pb-4 space-y-3 border-t border-surface-600 pt-3 animate-fade-in">
                <div>
                  <p className="font-mono text-xs text-gray-500 uppercase tracking-wider mb-1">Description</p>
                  <p className="text-sm text-gray-300">{f.description}</p>
                </div>
                <div>
                  <p className="font-mono text-xs text-gray-500 uppercase tracking-wider mb-1">Evidence</p>
                  <code className="block text-xs text-brand-400 bg-surface-900 p-2 rounded font-mono">
                    {f.evidence}
                  </code>
                </div>
                <div>
                  <p className="font-mono text-xs text-gray-500 uppercase tracking-wider mb-1">Remediation</p>
                  <p className="text-sm text-emerald-400">{f.solution}</p>
                </div>
                {f.references?.length > 0 && (
                  <div>
                    <p className="font-mono text-xs text-gray-500 uppercase tracking-wider mb-1">References</p>
                    <ul className="space-y-0.5">
                      {f.references.map((ref, ri) => (
                        <li key={ri}>
                          <a
                            href={ref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-xs text-blue-400 hover:text-blue-300 underline break-all"
                          >
                            {ref}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
