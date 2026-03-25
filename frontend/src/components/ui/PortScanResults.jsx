const STATE_STYLE = {
  open:     'text-emerald-400',
  filtered: 'text-yellow-400',
  closed:   'text-gray-600',
}

export default function PortScanResults({ data }) {
  if (!data) return null
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 font-mono text-sm">
        <span className="text-gray-400">Tool: <span className="text-white">{data.tool}</span></span>
        <span className="text-gray-400">Host: <span className="text-brand-400">{data.host}</span></span>
        <span className="text-gray-400">Open: <span className="text-emerald-400">{data.open_count}</span></span>
        <span className="text-gray-400">Scanned: <span className="text-white">{data.total_scanned}</span></span>
      </div>

      <div className="overflow-x-auto rounded border border-surface-600">
        <table className="w-full font-mono text-sm">
          <thead>
            <tr className="border-b border-surface-600 bg-surface-700/50">
              {['PORT', 'STATE', 'SERVICE', 'VERSION'].map((h) => (
                <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-500 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-700">
            {data.ports.map((p) => (
              <tr key={p.port} className="hover:bg-surface-700/30 transition-colors">
                <td className="px-4 py-2.5 text-brand-400">{p.port}/tcp</td>
                <td className={`px-4 py-2.5 font-medium ${STATE_STYLE[p.state] || 'text-gray-400'}`}>
                  {p.state}
                </td>
                <td className="px-4 py-2.5 text-gray-300">{p.service}</td>
                <td className="px-4 py-2.5 text-gray-500">{p.version || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-600 font-mono">$ {data.command}</p>
    </div>
  )
}
