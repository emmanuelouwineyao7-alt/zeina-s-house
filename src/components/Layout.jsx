import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import FloatingWhatsApp from './FloatingWhatsApp.jsx'
import { useReveal } from '../hooks/useReveal.js'

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')

  useReveal(pathname)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      {/* Les pages Collection et À propos compensent la hauteur du header fixe. */}
      <main style={pathname === '/' ? undefined : { paddingTop: 'var(--header-height)' }}>
        {children}
      </main>
      <Footer />
      {!isAdmin && <FloatingWhatsApp />}
    </>
  )
}
