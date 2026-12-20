import { useEffect, useState } from 'react' // Manages live doctor queue and profile
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  ListOrdered,
  User,
  Users,
} from 'lucide-react' // Dashboard icons
import ChangePasswordForm from '../../components/ChangePasswordForm'
import UserIdCard from '../../components/UserIdCard' // CureQ Doctor ID Card
import DashboardLayout from '../../layouts/DashboardLayout' // Sidebar layout
import api, { extractErrorMessage } from '../../services/api'
import '../DashboardCommon.css'

function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [availability, setAvailability] = useState('Available')
  const [profile, setProfile] = useState(null)
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  // Sidebar navigation items for Doctor Portal
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'queue', label: 'Appointments & Queue', icon: ListOrdered },
    { id: 'availability', label: 'Availability', icon: CheckCircle2 },
    { id: 'profile', label: 'ID Card & Profile', icon: User },
  ]

  // Re-fetch doctor profile and queue list after updating a patient's status
  async function refreshDoctor() {
    try {
      const [meRes, dashRes] = await Promise.all([
        api.get('/api/auth/me'), // Fetch Doctor ID Card details
        api.get('/api/dashboard/doctor'), // Fetch assigned patients from PostgreSQL
      ])
      setProfile(meRes.data)
      setDashboard(dashRes.data)
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Could not load doctor dashboard.'))
    } finally {
      setLoading(false)
    }
  }

  // Runs once when DoctorDashboard loads
  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        const [meRes, dashRes] = await Promise.all([
          api.get('/api/auth/me'),
          api.get('/api/dashboard/doctor'),
        ])
        if (isMounted) {
          setProfile(meRes.data)
          setDashboard(dashRes.data)
        }
      } catch (error) {
        if (isMounted) setErrorMessage(extractErrorMessage(error, 'Could not load dashboard.'))
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()
    return () => {
      isMounted = false
    }
  }, [])

  async function handleStatusChange(appointmentId, nextStatus) {
    try {
      await api.patch(`/api/appointments/${appointmentId}/status`, { status: nextStatus })
      refreshDoctor()
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Could not update queue status.'))
    }
  }

  const stats = dashboard?.stats || {
    today_appointments: 0,
    assigned_patients: 0,
    waiting_in_queue: 0,
    completed_today: 0,
  }
  const appointments = dashboard?.appointments || []

  return (
    <DashboardLayout
      roleTitle="Doctor Portal"
      userName={profile?.full_name || 'Doctor'}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <section className="dashboard-banner">
        <h1>Welcome, {profile?.full_name || 'Doctor'}</h1>
        <p>
          {profile?.specialization
            ? `${profile.specialization} Department — Availability: ${availability}`
            : `Availability: ${availability}`}
        </p>
      </section>

      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {/* 4 Doctor Statistics Cards */}
      <section className="stats-grid">
        <div className="stat-card">
          <div>
            <p className="stat-label">Today&apos;s Appointments</p>
            <p className="stat-value">{loading ? '...' : stats.today_appointments}</p>
          </div>
          <div className="stat-icon"><Calendar size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Assigned Patients</p>
            <p className="stat-value">{loading ? '...' : stats.assigned_patients}</p>
          </div>
          <div className="stat-icon"><Users size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Waiting in Queue</p>
            <p className="stat-value">{loading ? '...' : stats.waiting_in_queue}</p>
          </div>
          <div className="stat-icon"><ListOrdered size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Completed Today</p>
            <p className="stat-value">{loading ? '...' : stats.completed_today}</p>
          </div>
          <div className="stat-icon"><ClipboardList size={22} /></div>
        </div>
      </section>

      {/* Availability Control */}
      {(activeTab === 'overview' || activeTab === 'availability') && (
        <section className="dashboard-panel">
          <h2>Doctor Availability</h2>
          <div className="filter-group">
            {['Available', 'In Consultation', 'On Break'].map((option) => (
              <button
                key={option}
                type="button"
                className={`filter-btn ${availability === option ? 'active' : ''}`}
                onClick={() => setAvailability(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Assigned Patients & Queue Management */}
      {(activeTab === 'overview' || activeTab === 'queue') && (
        <section className="dashboard-panel">
          <h2>Assigned Patients & Queue Management</h2>
          {appointments.length === 0 ? (
            <p className="empty-text">No patient appointments assigned yet.</p>
          ) : (
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Patient</th>
                    <th>Date & Slot</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Queue Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.token_number}</strong></td>
                      <td>{item.patient_name}</td>
                      <td>{item.appointment_date} • {item.time_slot}</td>
                      <td>{item.is_elderly_priority ? 'Elderly (60+)' : 'Regular'}</td>
                      <td>
                        <span className={`status-pill pill-${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-btn-group">
                          <button
                            type="button"
                            className="btn-approve"
                            onClick={() => handleStatusChange(item.id, 'Called')}
                          >
                            Call
                          </button>
                          <button
                            type="button"
                            className="btn-doc"
                            onClick={() => handleStatusChange(item.id, 'Completed')}
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            className="btn-reject"
                            onClick={() => handleStatusChange(item.id, 'Absent')}
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Profile, Doctor ID Card & Change Password */}
      {(activeTab === 'overview' || activeTab === 'profile') && (
        <>
          <section className="dashboard-panel">
            <h2>Your CureQ Doctor ID Card</h2>
            {profile ? <UserIdCard user={profile} /> : <p className="empty-text">Loading ID card...</p>}
          </section>

          {activeTab === 'profile' && (
            <section className="dashboard-panel">
              <h2>Change Password</h2>
              <ChangePasswordForm />
            </section>
          )}
        </>
      )}
    </DashboardLayout>
  )
}

export default DoctorDashboard
