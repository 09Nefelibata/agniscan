import { useState, useCallback } from 'react'
import { scansApi } from '../services/api'

export function useScans() {
  const [scans, setScans]     = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const fetchScans = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await scansApi.list()
      setScans(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const submitScan = useCallback(async (target, scan_type) => {
    const newScan = await scansApi.submit(target, scan_type)
    setScans((prev) => [newScan, ...prev])
    return newScan
  }, [])

  const refreshScan = useCallback(async (id) => {
    const updated = await scansApi.get(id)
    setScans((prev) => prev.map((s) => (s.id === id ? updated : s)))
    return updated
  }, [])

  return { scans, loading, error, fetchScans, submitScan, refreshScan }
}
