import { cloneElement, useState } from 'react'
import AdminLogin from './AdminLogin.jsx'
import { isAdminAuthenticated, signOutAdmin } from '../config/admin.js'

/**
 * Affiche l'écran de connexion tant que la session administrateur est absente.
 * La page protégée reçoit une fonction `onLogout` via cloneElement.
 */
export default function AdminGuard({ children }) {
  const [authenticated, setAuthenticated] = useState(isAdminAuthenticated)

  const handleLogout = () => {
    signOutAdmin()
    setAuthenticated(false)
  }

  if (!authenticated) {
    return <AdminLogin onSuccess={() => setAuthenticated(true)} />
  }

  return cloneElement(children, { onLogout: handleLogout })
}
