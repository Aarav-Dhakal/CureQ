import './PublicPages.css'

function AboutPage() {
  return (
    <div className="public-container">
      <h1 className="public-heading">About CureQ</h1>
      <p className="public-subtext">
        CureQ is a web-based Hospital Outpatient Department (OPD) Appointment and Queue Management System.
      </p>

      <div className="public-grid-2">
        <div className="public-card">
          <h3>Our Mission</h3>
          <p>
            To replace long, crowded paper-ticket hospital queues with an organized,
            transparent digital booking and queue tracking system for patients, doctors,
            and hospital administrators.
          </p>
        </div>

        <div className="public-card">
          <h3>Three Role-Based Portals</h3>
          <p>
            CureQ provides dedicated dashboards for Patients (booking, queue tracking, ID card),
            Doctors (assigned patient queue, consultation status, ID card), and Hospital Admins
            (identity verification, appointment monitoring, statistics).
          </p>
        </div>
      </div>
    </div>
  )
}

export default AboutPage
