import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme.js'
import { useScrollHeader } from '../hooks/useScrollHeader.js'
import { SunIcon, MoonIcon, MenuIcon, CloseIcon, AdminIcon } from './Icons.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Accueil' },
  { to: '/collection', label: 'Collection' },
  { to: '/a-propos', label: 'À propos' },
]

export default function Header() {
  const { toggleTheme } = useTheme()
  const scrolled = useScrollHeader()
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  // Ferme le menu mobile à chaque changement de page.
  useEffect(() => setMenuOpen(false), [pathname])

  const renderNavLinks = () =>
    NAV_ITEMS.map(({ to, label }) => (
      <NavLink
        key={to}
        to={to}
        end={to === '/'}
        className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        onClick={() => setMenuOpen(false)}
      >
        {label}
      </NavLink>
    ))

  return (
    <>
      <header className={`header${scrolled ? ' header-scrolled' : ''}`}>
        <div className="container nav-container">
          <Link to="/" className="logo" onClick={() => setMenuOpen(false)}>
            ZEINA'S<span>HOUSE</span>
          </Link>

          <nav className="nav-menu" aria-label="Navigation principale">
            {renderNavLinks()}
          </nav>

          <div className="header-actions">
            <NavLink
              to="/admin"
              className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
              aria-label="Espace administrateur"
              title="Espace administrateur"
              onClick={() => setMenuOpen(false)}
            >
              <AdminIcon />
            </NavLink>

            <button className="theme-toggle-btn" type="button" aria-label="Changer de thème" onClick={toggleTheme}>
              <SunIcon className="sun-icon" />
              <MoonIcon className="moon-icon" />
            </button>

            <button
              className="burger-menu-btn"
              type="button"
              aria-label={menuOpen ? 'Fermer le menu mobile' : 'Ouvrir le menu mobile'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <MenuIcon className="menu-icon" style={{ display: menuOpen ? 'none' : 'block' }} />
              <CloseIcon className="close-icon" style={{ display: menuOpen ? 'block' : 'none' }} />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`nav-overlay${menuOpen ? ' active' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <nav className={`mobile-nav${menuOpen ? ' active' : ''}`} aria-label="Navigation mobile">
        {renderNavLinks()}
      </nav>
    </>
  )
}
