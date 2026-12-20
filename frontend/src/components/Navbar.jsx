import { useState } from 'react' // Manages mobile menu toggle state
import { Link, NavLink, useNavigate } from 'react-router-dom' // Client-side navigation links
import { Menu, X } from 'lucide-react' // Hamburger and close icons
import cureqLogo from '../assets/images/cureq-logo.jpg' // CureQ brand logo
import {
  clearAuthSession,
  getDashboardPathByRole,
  getSavedUser,
  getToken,
} from '../services/api'
import './Navbar.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false) // Controls mobile dropdown menu
  const navigate = useNavigate()
  const currentUser = getToken() ? getSavedUser() : null // Check if user is logged in

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleLogout() {
    clearAuthSession() // Remove JWT token and user data
    closeMenu()
    navigate('/login') // Redirect back to login screen
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <img src={cureqLogo} alt="CureQ Logo" className="navbar-logo" />
          <div className="navbar-brand-text">
            <span className="brand-name">CureQ</span>
            <span className="brand-tag">Hospital OPD & Queue Portal</span>
          </div>
        </Link>

        <button
          type="button"
          className="menu-toggle-btn"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end className="nav-link" onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/about" className="nav-link" onClick={closeMenu}>
            About
          </NavLink>
          <NavLink to="/services" className="nav-link" onClick={closeMenu}>
            Services
          </NavLink>
          <NavLink to="/contact" className="nav-link" onClick={closeMenu}>
            Contact
          </NavLink>

          {currentUser ? (
            <>
              <NavLink
                to={getDashboardPathByRole(currentUser.role)}
                className="nav-link"
                onClick={closeMenu}
              >
                Dashboard
              </NavLink>
              <button type="button" className="nav-btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/register/patient" className="nav-link" onClick={closeMenu}>
                Patient Register
              </NavLink>
              <NavLink to="/register/doctor" className="nav-link" onClick={closeMenu}>
                Doctor Register
              </NavLink>
              <NavLink to="/login" className="nav-btn-outline" onClick={closeMenu}>
                Login
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
