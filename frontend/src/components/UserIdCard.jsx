import cureqLogo from '../assets/images/cureq-logo.jpg' // CureQ hospital logo
import { API_BASE_URL } from '../services/api' // Used to build profile photo URL
import './UserIdCard.css'

function UserIdCard({ user }) {
  if (!user) return null // Do not render until user profile is loaded

  const isDoctor = user.role === 'DOCTOR' // Switch card style between Doctor Card and Patient Card
  const photoUrl = user.profile_photo_path
    ? `${API_BASE_URL}/${user.profile_photo_path}`
    : null

  // Create 2-letter initials fallback if user has not uploaded a photo yet
  const initials = (user.full_name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className={`id-card ${isDoctor ? 'id-card-doctor' : 'id-card-patient'}`}>
      {/* Card Header */}
      <div className="id-card-header">
        <div className="id-card-brand">
          <img src={cureqLogo} alt="CureQ" className="id-card-logo" />
          <div>
            <h4>CureQ Hospital</h4>
            <span>{isDoctor ? 'DOCTOR IDENTITY CARD' : 'PATIENT IDENTITY CARD'}</span>
          </div>
        </div>
        <span className="id-card-number">{user.card_id}</span>
      </div>

      {/* Card Body: Photo + User Details */}
      <div className="id-card-body">
        <div className="id-card-photo-box">
          {photoUrl ? (
            <img src={photoUrl} alt={user.full_name} className="id-card-photo" />
          ) : (
            <div className="id-card-avatar">{initials}</div>
          )}
          <span className={`id-status-pill status-${(user.account_status || 'pending').toLowerCase()}`}>
            {user.account_status}
          </span>
        </div>

        <div className="id-card-details">
          <h3>{user.full_name}</h3>
          <p className="id-card-role-line">
            {isDoctor
              ? `${user.specialization || 'OPD Specialist'} • ${user.medical_qualification || 'Medical Doctor'}`
              : 'Registered OPD Patient'}
          </p>

          <div className="id-card-grid">
            <div>
              <span className="id-label">Email</span>
              <span className="id-value">{user.email}</span>
            </div>
            <div>
              <span className="id-label">Phone</span>
              <span className="id-value">{user.phone || '-'}</span>
            </div>

            {isDoctor ? (
              <>
                <div>
                  <span className="id-label">Specialization</span>
                  <span className="id-value">{user.specialization || '-'}</span>
                </div>
                <div>
                  <span className="id-label">Qualification</span>
                  <span className="id-value">{user.medical_qualification || '-'}</span>
                </div>
                <div>
                  <span className="id-label">NMC Reg. No.</span>
                  <span className="id-value">{user.nmc_registration_number || '-'}</span>
                </div>
                <div>
                  <span className="id-label">Address</span>
                  <span className="id-value">{user.address || '-'}</span>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="id-label">Age / DOB</span>
                  <span className="id-value">
                    {user.age !== null && user.age !== undefined ? `${user.age} yrs` : '-'} ({user.dob || '-'})
                  </span>
                </div>
                <div>
                  <span className="id-label">ID Number</span>
                  <span className="id-value">
                    {user.identity_doc_type ? `${user.identity_doc_type}: ` : ''}
                    {user.identity_doc_number || '-'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserIdCard
