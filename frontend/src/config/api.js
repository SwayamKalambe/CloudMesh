export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5001'
).replace(/\/+$/, '')

export const AWS_ACCOUNT_STORAGE_KEY = 'cloudmesh.awsAccountId'
export const CLOUD_ACCOUNT_STORAGE_PREFIX = 'cloudmesh.cloudAccount.'

export function getSelectedCloudAccountId(provider) {
  return window.sessionStorage.getItem(`${CLOUD_ACCOUNT_STORAGE_PREFIX}${provider}`) || ''
}

export function setSelectedCloudAccountId(provider, accountId) {
  const key = `${CLOUD_ACCOUNT_STORAGE_PREFIX}${provider}`
  if (accountId) window.sessionStorage.setItem(key, accountId)
  else window.sessionStorage.removeItem(key)
}

export function getSelectedAwsAccountId() {
  return window.sessionStorage.getItem(AWS_ACCOUNT_STORAGE_KEY) || ''
}

export function setSelectedAwsAccountId(accountId) {
  if (accountId) window.sessionStorage.setItem(AWS_ACCOUNT_STORAGE_KEY, accountId)
  else window.sessionStorage.removeItem(AWS_ACCOUNT_STORAGE_KEY)
}

export async function apiRequest(path, { token, ...options } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(getSelectedAwsAccountId() ? { 'X-Cloud-Account-Id': getSelectedAwsAccountId() } : {}),
      ...options.headers,
    },
  })

  let result
  try {
    result = await response.json()
  } catch {
    throw new Error('The server returned an unreadable response.')
  }

  if (!response.ok) throw new Error(result.message || 'The request failed.')
  return result
}
