import { useEffect, useState } from 'react'
import { apiRequest } from '../config/api.js'

export function useEC2Metrics(token, { periodSeconds = 300, refreshSeconds = 30 } = {}) {
  const [instances, setInstances] = useState([])
  const [selectedInstanceId, setSelectedInstanceId] = useState('')
  const [metrics, setMetrics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/ec2/instances', { token })
      .then((result) => {
        if (!active) return
        const availableInstances = result.data.instances || []
        setInstances(availableInstances)
        setSelectedInstanceId((current) => current || availableInstances[0]?.instanceId || '')
      })
      .catch(() => {
        if (active) setError('Could not load EC2 instances.')
      })
    return () => { active = false }
  }, [token])

  useEffect(() => {
    if (!selectedInstanceId) {
      setMetrics([])
      setLoading(false)
      return undefined
    }

    let active = true
    const loadMetrics = () => {
      setLoading(true)
      setError('')
      apiRequest(`/cloudwatch/ec2/instances/${selectedInstanceId}/metrics?period=${periodSeconds}`, { token })
        .then((result) => { if (active) setMetrics(result.data.metrics || []) })
        .catch((requestError) => { if (active) setError(requestError.message || 'Could not load CloudWatch metrics.') })
        .finally(() => { if (active) setLoading(false) })
    }

    loadMetrics()
    const intervalId = window.setInterval(loadMetrics, refreshSeconds * 1000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [periodSeconds, refreshSeconds, selectedInstanceId, token])

  return {
    instances,
    selectedInstanceId,
    onSelectInstance: setSelectedInstanceId,
    metrics,
    loading,
    error,
  }
}
