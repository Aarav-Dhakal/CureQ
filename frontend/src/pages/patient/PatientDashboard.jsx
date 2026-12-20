import { useEffect, useState } from 'react' // Manages live patient profile and appointments
import {
  Calendar,
  CalendarCheck,
  CalendarPlus,
  Clock,
  LayoutDashboard,
  ListOrdered,
  User,
  XCircle,
} from 'lucide-react' // Dashboard icons
import ChangePasswordForm from '../../components/ChangePasswordForm' // Change password section
import UserIdCard from '../../components/UserIdCard' // CureQ Patient ID Card
import DashboardLayout from '../../layouts/DashboardLayout' // Sidebar layout
import api, { extractErrorMessage } from '../../services/api'
import '../LoginPage.css'
import '../DashboardCommon.css'

function PatientDashboard() {
  const [activeTab, setActiveTab] = useState('overview') // Active sidebar tab
  const [profile, setProfile] = useState(null) // Logged-in patient profile
  const [dashboard, setDashboard] = useState(null) // Live stats, queue, appointments, doctors
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  // Book appointment form state
  const [selectedDoctorId, setSelectedDoctorId] = useState('')
  const [department, setDepartment] = useState('General OPD')
  const [appointmentDate, setAppointmentDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('10:00 AM')
  const [bookingMessage, setBookingMessage] = useState('')

  // Sidebar navigation items (add a new object here to add a sidebar menu item)
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'book', label: 'Book Appointment', icon: CalendarPlus },
    { id: 'queue', label: 'Queue Status', icon: ListOrdered },
    { id: 'appointments', label: 'My Appointments', icon: Calendar },
    { id: 'profile', label: 'ID Card & Profile', icon: User },
  ]

  // Re-fetch profile and dashboard stats after booking or cancelling an appointment
  async function refreshData() {
    try {
      const [meRes, dashRes] = await Promise.all([
        api.get('/api/auth/me'), // Fetch logged-in user details for ID Card
        api.get('/api/dashboard/patient'), // Fetch live appointment stats & queue from PostgreSQL
      ])
      setProfile(meRes.data)
      setDashboard(dashRes.data)
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Could not load patient dashboard.'))
    } finally {
      setLoading(false)
    }
  }

  // Runs once when PatientDashboard mounts to load initial live data from FastAPI
  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        const [meRes, dashRes] = await Promise.all([
          api.get('/api/auth/me'),
          api.get('/api/dashboard/patient'),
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

  const stats = dashboard?.stats || {
    total_appointments: 0,
    upcoming_appointments: 0,
    completed_appointments: 0,
    cancelled_appointments: 0,
  }
  const activeQueue = dashboard?.active_queue || {
    token_number: 'None',
    department: '-',
    doctor_name: '-',
    status: 'No Active Queue',
    patients_ahead: 0,
    estimated_wait_minutes: 0,
  }
  const appointments = dashboard?.appointments || []
  const doctors = dashboard?.doctors || []

  async function handleBookSubmit(event) {
    event.preventDefault()
    setBookingMessage('')
    setErrorMessage('')

    if (!appointmentDate) {
      setErrorMessage('Please choose an appointment date.')
      return
    }

    const chosenDoctor = doctors.find((d) => String(d.id) === String(selectedDoctorId))
    const doctorName = chosenDoctor ? chosenDoctor.full_name : 'Assigned OPD Doctor'
    const deptName = chosenDoctor ? chosenDoctor.specialization : department

    try {
      const response = await api.post('/api/appointments', {
        department: deptName,
        doctor_id: chosenDoctor ? chosenDoctor.id : null,
        doctor_name: doctorName,
        appointment_date: appointmentDate,
        time_slot: timeSlot,
      })
      setBookingMessage(response.data.message)
      setAppointmentDate('')
      refreshData()
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Could not book appointment.'))
    }
  }

  async function handleCancel(appointmentId) {
    try {
      await api.patch(`/api/appointments/${appointmentId}/cancel`)
      refreshData()
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Could not cancel appointment.'))
    }
  }

  return (
    <DashboardLayout
      roleTitle="Patient Portal"
      userName={profile?.full_name || 'Patient'}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <section className="dashboard-banner">
        <h1>Welcome back, {profile?.full_name || 'Patient'}</h1>
        <p>Track your OPD appointments, live queue token, and CureQ Patient ID Card.</p>
      </section>

      {errorMessage && <p className="error-message">{errorMessage}</p>}
      {bookingMessage && <p className="success-message">{bookingMessage}</p>}

      {/* 4 Required Appointment Statistics Cards */}
      <section className="stats-grid">
        <div className="stat-card">
          <div>
            <p className="stat-label">Total Appointments</p>
            <p className="stat-value">{loading ? '...' : stats.total_appointments}</p>
          </div>
          <div className="stat-icon"><Calendar size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Upcoming Appointments</p>
            <p className="stat-value">{loading ? '...' : stats.upcoming_appointments}</p>
          </div>
          <div className="stat-icon"><Clock size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Completed Appointments</p>
            <p className="stat-value">{loading ? '...' : stats.completed_appointments}</p>
          </div>
          <div className="stat-icon"><CalendarCheck size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Cancelled Appointments</p>
            <p className="stat-value">{loading ? '...' : stats.cancelled_appointments}</p>
          </div>
          <div className="stat-icon"><XCircle size={22} /></div>
        </div>
      </section>

      {/* Queue Status */}
      {(activeTab === 'overview' || activeTab === 'queue') && (
        <section className="dashboard-panel">
          <h2>Current Queue Status ({activeQueue.status})</h2>
          <p className="empty-text" style={{ paddingTop: 0 }}>
            {activeQueue.department !== '-'
              ? `${activeQueue.department} OPD — ${activeQueue.doctor_name}`
              : 'You currently have no active OPD queue token.'}
          </p>
          <div className="queue-strip">
            <div>
              <p className="queue-strip-label">Your Token</p>
              <p className="queue-strip-val">{activeQueue.token_number}</p>
            </div>
            <div>
              <p className="queue-strip-label">Patients Ahead</p>
              <p className="queue-strip-val">{activeQueue.patients_ahead}</p>
            </div>
            <div>
              <p className="queue-strip-label">Estimated Wait</p>
              <p className="queue-strip-val">{activeQueue.estimated_wait_minutes} min</p>
            </div>
          </div>
        </section>
      )}

      {/* Book Appointment */}
      {(activeTab === 'overview' || activeTab === 'book') && (
        <section className="dashboard-panel">
          <h2>Book New OPD Appointment</h2>
          <form className="login-form" style={{ maxWidth: '580px' }} onSubmit={handleBookSubmit}>
            <div className="form-group">
              <label htmlFor="book-doctor">Select Approved Doctor</label>
              <select
                id="book-doctor"
                value={selectedDoctorId}
                onChange={(event) => setSelectedDoctorId(event.target.value)}
              >
                <option value="">General OPD (Next Available Doctor)</option>
                {doctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.full_name} — {doc.specialization}
                  </option>
                ))}
              </select>
            </div>

            {!selectedDoctorId && (
              <div className="form-group">
                <label htmlFor="book-dept">OPD Department</label>
                <select
                  id="book-dept"
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                >
                  <option value="General OPD">General OPD</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="ENT">ENT</option>
                </select>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="book-date">Appointment Date</label>
              <input
                id="book-date"
                type="date"
                value={appointmentDate}
                onChange={(event) => setAppointmentDate(event.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-slot">Time Slot</label>
              <select
                id="book-slot"
                value={timeSlot}
                onChange={(event) => setTimeSlot(event.target.value)}
              >
                <option value="09:30 AM">09:30 AM</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="11:30 AM">11:30 AM</option>
                <option value="02:00 PM">02:00 PM</option>
              </select>
            </div>

            <button type="submit" className="login-btn">
              Confirm Appointment
            </button>
          </form>
        </section>
      )}

      {/* Recent Appointments Table */}
      {(activeTab === 'overview' || activeTab === 'appointments') && (
        <section className="dashboard-panel">
          <h2>Recent Appointments</h2>
          {appointments.length === 0 ? (
            <p className="empty-text">No appointments booked yet.</p>
          ) : (
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Department</th>
                    <th>Doctor</th>
                    <th>Date & Slot</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.token_number}</strong></td>
                      <td>{item.department}</td>
                      <td>{item.doctor_name}</td>
                      <td>{item.appointment_date} • {item.time_slot}</td>
                      <td>
                        <span className={`status-pill pill-${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        {item.status === 'Upcoming' || item.status === 'Waiting' ? (
                          <button
                            type="button"
                            className="btn-reject"
                            onClick={() => handleCancel(item.id)}
                          >
                            Cancel
                          </button>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Profile, Patient ID Card & Change Password */}
      {(activeTab === 'overview' || activeTab === 'profile') && (
        <>
          <section className="dashboard-panel">
            <h2>Your CureQ Patient ID Card</h2>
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

export default PatientDashboard
