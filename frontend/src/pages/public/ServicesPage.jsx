import './PublicPages.css'

function ServicesPage() {
  return (
    <div className="public-container">
      <h1 className="public-heading">CureQ OPD Services</h1>
      <p className="public-subtext">
        Core outpatient services supported across CureQ.
      </p>

      <div className="public-grid-2">
        <div className="public-card">
          <h3>1. Digital OPD Registration</h3>
          <p>
            Patients and doctors register online with identity/NMC verification and receive
            a CureQ Digital ID Card once approved.
          </p>
        </div>

        <div className="public-card">
          <h3>2. Online Appointment Scheduling</h3>
          <p>
            View approved doctors by department, book available time slots, and manage
            upcoming or past appointments cleanly.
          </p>
        </div>

        <div className="public-card">
          <h3>3. Token & Queue Management</h3>
          <p>
            Automatic digital token generation with live queue status updates managed by
            doctors and monitored by administrators.
          </p>
        </div>

        <div className="public-card">
          <h3>4. Senior Citizen Priority</h3>
          <p>
            Patients aged 60+ are automatically flagged for elderly priority handling
            in the hospital OPD queue.
          </p>
        </div>
      </div>
    </div>
  )
}

export default ServicesPage
