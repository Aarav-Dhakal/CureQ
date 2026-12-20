import { useEffect, useState } from 'react' // Manages admin stats, verifications, appointments, and review modal
import {
  BarChart3,
  Calendar,
  LayoutDashboard,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react' // Sidebar & stat icons
import DashboardLayout from '../../layouts/DashboardLayout' // Sidebar layout
import api, { API_BASE_URL, extractErrorMessage } from '../../services/api'
import '../DashboardCommon.css'

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview') // overview, verifications, appointments, reports
  const [statusFilter, setStatusFilter] = useState('PENDING') // PENDING, APPROVED, REJECTED
  const [roleFilter, setRoleFilter] = useState('ALL') // ALL, PATIENT, DOCTOR
  const [registrations, setRegistrations] = useState([])
  const [adminSummary, setAdminSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  // Side-by-side Photo & Document Review Modal state
  const [reviewUser, setReviewUser] = useState(null)
  const [docUrl, setDocUrl] = useState('')
  const [docType, setDocType] = useState('')
  const [docLoading, setDocLoading] = useState(false)

  // Sidebar navigation items for Admin Portal
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'verifications', label: 'User Verifications', icon: ShieldCheck },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'reports', label: 'Reports & Stats', icon: BarChart3 },
  ]

  // Reload registrations and live hospital counts after Approve/Reject
  async function refreshAdmin(currentStatus, currentRole) {
    try {
      const params = { account_status: currentStatus }
      if (currentRole !== 'ALL') params.role = currentRole
      const [regRes, sumRes] = await Promise.all([
        api.get('/api/admin/registrations', { params }), // Fetch filtered Patient/Doctor registrations
        api.get('/api/dashboard/admin'), // Fetch hospital-wide live counts from PostgreSQL
      ])
      setRegistrations(regRes.data.registrations || [])
      setAdminSummary(sumRes.data)
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Could not load admin dashboard.'))
    } finally {
      setLoading(false)
    }
  }

  // Re-runs whenever Admin switches status (PENDING/APPROVED/REJECTED) or role filter
  useEffect(() => {
    let isMounted = true

    async function load() {
      try {
        const params = { account_status: statusFilter }
        if (roleFilter !== 'ALL') params.role = roleFilter
        const [regRes, sumRes] = await Promise.all([
          api.get('/api/admin/registrations', { params }),
          api.get('/api/dashboard/admin'),
        ])
        if (isMounted) {
          setRegistrations(regRes.data.registrations || [])
          setAdminSummary(sumRes.data)
          setErrorMessage('')
        }
      } catch (error) {
        if (isMounted) setErrorMessage(extractErrorMessage(error, 'Could not load admin data.'))
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    load()
    return () => {
      isMounted = false
    }
  }, [statusFilter, roleFilter])

  function closeReviewModal() {
    if (docUrl) URL.revokeObjectURL(docUrl)
    setReviewUser(null)
    setDocUrl('')
    setDocType('')
  }

  async function handleOpenReview(userItem) {
    setErrorMessage('')
    setReviewUser(userItem)
    setDocUrl('')
    setDocType('')

    if (!userItem.has_identity_doc && !userItem.has_medical_license) return

    setDocLoading(true)
    try {
      const response = await api.get(`/api/admin/registrations/${userItem.id}/document`, {
        responseType: 'blob',
      })
      const blob = response.data
      setDocType(blob.type || '')
      setDocUrl(URL.createObjectURL(blob))
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Could not load submitted document.'))
    } finally {
      setDocLoading(false)
    }
  }

  async function handleApprove(userId) {
    setActionMessage('')
    try {
      const response = await api.post(`/api/admin/registrations/${userId}/approve`)
      setActionMessage(response.data.message)
      closeReviewModal()
      refreshAdmin(statusFilter, roleFilter)
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Approve failed.'))
    }
  }

  async function handleReject(userId) {
    const reason = window.prompt('Enter rejection reason for this user:')
    if (!reason || !reason.trim()) return

    setActionMessage('')
    try {
      const response = await api.post(`/api/admin/registrations/${userId}/reject`, {
        reason: reason.trim(),
      })
      setActionMessage(response.data.message)
      closeReviewModal()
      refreshAdmin(statusFilter, roleFilter)
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Reject failed.'))
    }
  }

  const stats = adminSummary?.stats || {
    total_patients: 0,
    total_doctors: 0,
    total_appointments: 0,
    pending_verifications: 0,
    upcoming_appointments: 0,
    completed_appointments: 0,
    cancelled_appointments: 0,
  }
  const appointments = adminSummary?.appointments || []
  const denom = stats.total_appointments || 1
  const completedPct = Math.round((stats.completed_appointments / denom) * 100)
  const upcomingPct = Math.round((stats.upcoming_appointments / denom) * 100)
  const cancelledPct = Math.round((stats.cancelled_appointments / denom) * 100)

  return (
    <DashboardLayout
      roleTitle="Admin Portal"
      userName="CureQ Administrator"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <section className="dashboard-banner">
        <h1>Hospital Administration Overview</h1>
        <p>Verify Patient & Doctor accounts, compare photos with documents, and monitor OPD activity.</p>
      </section>

      {errorMessage && <p className="error-message">{errorMessage}</p>}
      {actionMessage && <p className="success-message">{actionMessage}</p>}

      {/* 4 Admin Summary Stat Cards */}
      <section className="stats-grid">
        <div className="stat-card">
          <div>
            <p className="stat-label">Total Patients</p>
            <p className="stat-value">{loading ? '...' : stats.total_patients}</p>
          </div>
          <div className="stat-icon"><Users size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Total Doctors</p>
            <p className="stat-value">{loading ? '...' : stats.total_doctors}</p>
          </div>
          <div className="stat-icon"><Stethoscope size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Total Appointments</p>
            <p className="stat-value">{loading ? '...' : stats.total_appointments}</p>
          </div>
          <div className="stat-icon"><Calendar size={22} /></div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Pending Verifications</p>
            <p className="stat-value">{loading ? '...' : stats.pending_verifications}</p>
          </div>
          <div className="stat-icon"><ShieldCheck size={22} /></div>
        </div>
      </section>

      {/* User Verification Table */}
      {(activeTab === 'overview' || activeTab === 'verifications') && (
        <section className="dashboard-panel">
          <h2>Patient & Doctor Verification Queue</h2>
          <div className="filter-bar">
            <div className="filter-group">
              {['PENDING', 'APPROVED', 'REJECTED'].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`filter-btn ${statusFilter === status ? 'active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="filter-group">
              {['ALL', 'PATIENT', 'DOCTOR'].map((role) => (
                <button
                  key={role}
                  type="button"
                  className={`filter-btn ${roleFilter === role ? 'active' : ''}`}
                  onClick={() => setRoleFilter(role)}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="empty-text">Loading registrations...</p>
          ) : registrations.length === 0 ? (
            <p className="empty-text">No {statusFilter.toLowerCase()} registrations found.</p>
          ) : (
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Card ID</th>
                    <th>Applicant</th>
                    <th>Role</th>
                    <th>Age / DOB</th>
                    <th>Verification Info</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((item) => {
                    const thumbUrl = item.profile_photo_path
                      ? `${API_BASE_URL}/${item.profile_photo_path}`
                      : null
                    return (
                      <tr key={item.id}>
                        <td>
                          {thumbUrl ? (
                            <img src={thumbUrl} alt={item.full_name} className="admin-thumb-photo" />
                          ) : (
                            <span className="no-photo-badge">No Photo</span>
                          )}
                        </td>
                        <td><strong>{item.card_id}</strong></td>
                        <td>
                          <div><strong>{item.full_name}</strong></div>
                          <div>{item.email}</div>
                          <div>{item.phone}</div>
                        </td>
                        <td>{item.role}</td>
                        <td>
                          {item.age !== null ? `${item.age} yrs` : '-'}
                          <div>{item.dob || '-'}</div>
                        </td>
                        <td>
                          {item.role === 'PATIENT' ? (
                            <div>{item.identity_doc_type}: {item.identity_doc_number}</div>
                          ) : (
                            <>
                              <div><strong>Specialist:</strong> {item.specialization || '-'}</div>
                              <div><strong>Qualification:</strong> {item.medical_qualification || '-'}</div>
                              <div><strong>NMC:</strong> {item.nmc_registration_number || '-'}</div>
                            </>
                          )}
                          {item.rejection_reason && (
                            <div style={{ color: '#dc2626', fontSize: '12px' }}>
                              Rejected: {item.rejection_reason}
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="action-btn-group">
                            <button
                              type="button"
                              className="btn-doc"
                              onClick={() => handleOpenReview(item)}
                            >
                              Review Photo & Doc
                            </button>
                            {item.account_status !== 'APPROVED' && (
                              <button
                                type="button"
                                className="btn-approve"
                                onClick={() => handleApprove(item.id)}
                              >
                                Approve
                              </button>
                            )}
                            {item.account_status !== 'REJECTED' && (
                              <button
                                type="button"
                                className="btn-reject"
                                onClick={() => handleReject(item.id)}
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Appointments Monitoring */}
      {(activeTab === 'overview' || activeTab === 'appointments') && (
        <section className="dashboard-panel">
          <h2>Recent Hospital Appointments</h2>
          {appointments.length === 0 ? (
            <p className="empty-text">No appointments booked yet.</p>
          ) : (
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Department</th>
                    <th>Date & Slot</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.token_number}</strong></td>
                      <td>{item.patient_name}</td>
                      <td>{item.doctor_name}</td>
                      <td>{item.department}</td>
                      <td>{item.appointment_date} • {item.time_slot}</td>
                      <td>
                        <span className={`status-pill pill-${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Reports & Statistics */}
      {(activeTab === 'overview' || activeTab === 'reports') && (
        <section className="dashboard-panel">
          <h2>OPD Appointment Statistics</h2>
          <div className="report-list">
            <div>
              <div className="report-row-top">
                <span>Completed Appointments</span>
                <strong>{stats.completed_appointments} ({completedPct}%)</strong>
              </div>
              <div className="report-track">
                <div className="report-fill" style={{ width: `${completedPct}%` }} />
              </div>
            </div>

            <div>
              <div className="report-row-top">
                <span>Upcoming / Active Appointments</span>
                <strong>{stats.upcoming_appointments} ({upcomingPct}%)</strong>
              </div>
              <div className="report-track">
                <div className="report-fill" style={{ width: `${upcomingPct}%` }} />
              </div>
            </div>

            <div>
              <div className="report-row-top">
                <span>Cancelled / Absent</span>
                <strong>{stats.cancelled_appointments} ({cancelledPct}%)</strong>
              </div>
              <div className="report-track">
                <div className="report-fill" style={{ width: `${cancelledPct}%` }} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Side-by-Side Photo & Document Verification Modal */}
      {reviewUser && (
        <div className="review-modal-overlay">
          <div className="review-modal-card">
            <div className="review-modal-header">
              <div>
                <h2>Verify {reviewUser.role}: {reviewUser.full_name} ({reviewUser.card_id})</h2>
                <p>
                  {reviewUser.role === 'DOCTOR'
                    ? `Specialist: ${reviewUser.specialization} | Qualification: ${reviewUser.medical_qualification} | NMC: ${reviewUser.nmc_registration_number}`
                    : `Age: ${reviewUser.age} yrs (DOB: ${reviewUser.dob}) | ${reviewUser.identity_doc_type}: ${reviewUser.identity_doc_number}`}
                </p>
              </div>
              <button type="button" className="btn-doc" onClick={closeReviewModal}>
                Back to Dashboard
              </button>
            </div>

            <div className="review-compare-grid">
              <div className="review-box">
                <h3>1. Uploaded Profile Photo</h3>
                {reviewUser.profile_photo_path ? (
                  <img
                    src={`${API_BASE_URL}/${reviewUser.profile_photo_path}`}
                    alt={reviewUser.full_name}
                    className="review-media"
                  />
                ) : (
                  <p className="empty-text">No profile photo uploaded.</p>
                )}
              </div>

              <div className="review-box">
                <h3>2. Submitted {reviewUser.role === 'DOCTOR' ? 'Medical License' : 'Identity Document'}</h3>
                {docLoading ? (
                  <p className="empty-text">Loading document...</p>
                ) : !docUrl ? (
                  <p className="empty-text">No document available.</p>
                ) : docType.includes('pdf') ? (
                  <iframe src={docUrl} title="Submitted Document" className="review-pdf" />
                ) : (
                  <img src={docUrl} alt="Submitted Document" className="review-media" />
                )}
              </div>
            </div>

            <div className="review-modal-footer">
              <button type="button" className="btn-doc" onClick={closeReviewModal}>
                Back to Dashboard
              </button>
              <div className="action-btn-group">
                {reviewUser.account_status !== 'APPROVED' && (
                  <button
                    type="button"
                    className="btn-approve"
                    onClick={() => handleApprove(reviewUser.id)}
                  >
                    Approve Account
                  </button>
                )}
                {reviewUser.account_status !== 'REJECTED' && (
                  <button
                    type="button"
                    className="btn-reject"
                    onClick={() => handleReject(reviewUser.id)}
                  >
                    Reject Account
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default AdminDashboard
