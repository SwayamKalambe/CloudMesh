import { useEffect, useState } from 'react'
import { apiRequest } from '../config/api.js'
import { clearToken, getToken, saveToken } from '../utils/auth.js'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [token, setCurrentToken] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const storedToken = getToken()
    if (!storedToken) {
      setReady(true)
      return
    }

    apiRequest('/auth/', { token: storedToken })
      .then((result) => {
        setUser(result.data.user)
        setCurrentToken(storedToken)
      })
      .catch(() => clearToken())
      .finally(() => setReady(true))
  }, [])

  const signIn = async ({ email, password }) => {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    saveToken(result.data.token)
    setCurrentToken(result.data.token)
    setUser(result.data.user)
  }

  const signUp = async ({ name, email, password }) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })
  }

  const signOut = () => {
    clearToken()
    setCurrentToken(null)
    setUser(null)
  }

  return { user, token, ready, signIn, signUp, signOut }
}
