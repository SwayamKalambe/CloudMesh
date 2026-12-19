import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../config/api.js'

const initialCounts = {
  ec2: null,
  s3: null,
  rds: null,
  vpc: null,
  ecs: null,
  lambda: null,
  ebs: null,
}

const endpoints = [
  ['ec2', '/ec2/instances', (data) => data.total],
  ['s3', '/s3/buckets', (data) => data.total],
  ['rds', '/rds/instances', (data) => data.total],
  ['vpc', '/vpc/resources', (data) => data.totals.vpcs + data.totals.subnets + data.totals.securityGroups],
  ['ecs', '/ecs/resources', (data) => data.totals.clusters + data.totals.services + data.totals.tasks],
  ['lambda', '/lambda/functions', (data) => data.total],
  ['ebs', '/ebs/volumes', (data) => data.total],
]

export function useCloudResources(token) {
  const [counts, setCounts] = useState(initialCounts)
  const [loading, setLoading] = useState(false)
  const [updatedAt, setUpdatedAt] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    const results = await Promise.all(endpoints.map(async ([key, path, getCount]) => {
      try {
        const result = await apiRequest(path, { token })
        return [key, getCount(result.data)]
      } catch {
        return [key, null]
      }
    }))

    setCounts(Object.fromEntries(results))
    setUpdatedAt(new Date())
    setLoading(false)
  }, [token])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { counts, loading, updatedAt, refresh }
}
