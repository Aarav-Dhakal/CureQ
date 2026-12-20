import { useState } from 'react' // Manages mobile sidebar open/close
import { Link, useNavigate } from 'react-router-dom' // Home link and logout redirect
import { LogOut, Menu, X } from 'lucide-react' // Sidebar icons
import cureqLogo from '../assets/images/cureq-logo.jpg' // CureQ logo
import { clearAuthSession } from '../services/api' // Clears JWT on logout
import './DashboardLayout.css'

function DashboardLayout({
  roleTitle,
  userName,
  navItems,
  activeTab,
  onTabChange,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  // Switch active dashboard tab and close mobile sidebar drawer
  function handleSelect(tabId) {
    onTabChange(tabId)
    setSidebarOpen(false)
  }

  // Clear stored JWT token and return user to the Login page
  function handleLogout() {
    clearAuthSession()
    navigate('/login')
  }

  return (
    <div className="dash-shell">
      <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="dash-sidebar-top">
          <Link to="/" className="dash-brand">
            <img src={cureqLogo} alt="CureQ" className="dash-logo" />
            <div>
              <span className="dash-brand-name">CureQ</span>
              <span className="dash-role-label">{roleTitle}</span>
            </div>
          </Link>

          <button
            type="button"
            className="dash-close-btn"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="dash-nav">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                className={`dash-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                {Icon && <Icon size={18} />}
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="dash-sidebar-footer">
          <div className="dash-user-meta">
            <strong>{userName}</strong>
            <span>{roleTitle}</span>
          </div>

          <button type="button" className="dash-logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dash-content-wrap">
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            <button
              type="button"
              className="dash-open-btn"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="dash-topbar-title">{roleTitle}</h1>
              <p className="dash-topbar-sub">CureQ Hospital Appointment & Queue Management</p>
            </div>
          </div>

          <Link to="/" className="dash-home-link">
            Home
          </Link>
        </header>

        <main className="dash-main">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
