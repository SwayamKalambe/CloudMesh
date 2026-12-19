import { useEffect, useState } from 'react'
import { apiRequest } from '../config/api.js'

export function useS3Metrics(token) {
  const [buckets, setBuckets] = useState([])
  const [selectedBucket, setSelectedBucket] = useState('')
  const [region, setRegion] = useState('')
  const [metrics, setMetrics] = useState([])
  const [loadingBuckets, setLoadingBuckets] = useState(true)
  const [loadingMetrics, setLoadingMetrics] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/s3/buckets', { token })
      .then((result) => {
        if (!active) return
        const availableBuckets = result.data.buckets || []
        setBuckets(availableBuckets)
        setSelectedBucket((current) => current || availableBuckets[0]?.bucketName || '')
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load S3 buckets.')
      })
      .finally(() => { if (active) setLoadingBuckets(false) })
    return () => { active = false }
  }, [token])

  useEffect(() => {
    if (!selectedBucket) {
      setMetrics([])
      setLoadingMetrics(false)
      return undefined
    }

    let active = true
    setLoadingMetrics(true)
    setError('')
    apiRequest(`/cloudwatch/s3/buckets/${encodeURIComponent(selectedBucket)}/metrics`, { token })
      .then((result) => {
        if (!active) return
        setMetrics(result.data.metrics || [])
        setRegion(result.data.region || '')
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load S3 CloudWatch metrics.')
      })
      .finally(() => { if (active) setLoadingMetrics(false) })
    return () => { active = false }
  }, [selectedBucket, token])

  return {
    buckets,
    selectedBucket,
    onSelectBucket: setSelectedBucket,
    region,
    metrics,
    loading: loadingBuckets || loadingMetrics,
    error,
  }
}
