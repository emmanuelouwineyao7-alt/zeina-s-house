import { cloneElement, useEffect, useState } from 'react'
import LoginPage from '../pages/admin/LoginPage.jsx'
import { signOutAdmin, watchAdminSession } from '../config/admin.js'
import { initializeProductCatalogue } from '../data/productStore.js'

/**
 * Affiche l'écran de connexion tant que la session administrateur est absente.
 * La page protégée reçoit une fonction `onLogout` via cloneElement.
 */
export default function AdminGuard({ children }) {
  const [authenticated, setAuthenticated] = useState(false)
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let currentUserId = null

    const unsubscribe = watchAdminSession((user) => {
      if (!user) {
        currentUserId = null
        setAuthenticated(false)
        setChecking(false)
        return
      }

      if (currentUserId === user.id) return
      currentUserId = user.id
      setChecking(true)
      setError('')
      initializeProductCatalogue()
        .then(() => {
          if (!active) return
          setAuthenticated(true)
          setChecking(false)
        })
        .catch(async (catalogueError) => {
          if (!active) return
          setAuthenticated(false)
          setChecking(false)
          setError(catalogueError.message)
          await signOutAdmin()
        })
    }, (authError) => {
      setError(authError.message || 'Impossible de vérifier la session admin.')
      setChecking(false)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  if (checking) {
    return (
      <div className="admin-login-page">
        <p role="status">Vérification de la connexion...</p>
      </div>
    )
  }

  if (!authenticated) {
    return <LoginPage initialError={error} />
  }

  return cloneElement(children, { onLogout: signOutAdmin })
}
