import { Link } from 'react-router-dom' // Navigation buttons
import { CalendarCheck, Clock, ShieldCheck, Stethoscope } from 'lucide-react' // Feature icons
import './PublicPages.css'

function HomePage() {
  return (
    <div className="public-container">
      <section className="hero-card">
        <span className="hero-pill">Hospital OPD & Queue Portal</span>
        <h1>Smart Outpatient Appointments & Live Queue Tracking</h1>
        <p>
          CureQ helps patients book OPD appointments online, receive digital
          tokens, and track queue progress while enabling doctors and hospital
          administrators to manage daily visits efficiently.
        </p>
        <div className="hero-btn-row">
          <Link to="/register/patient" className="public-btn-primary">
            Register as Patient
          </Link>
          <Link to="/register/doctor" className="public-btn-outline">
            Register as Doctor
          </Link>
          <Link to="/login" className="public-btn-outline">
            Login
          </Link>
        </div>
      </section>

      <h2 className="public-heading">Why CureQ?</h2>
      <p className="public-subtext">
        Designed for busy outpatient departments to reduce physical lines and waiting uncertainty.
      </p>

      <div className="public-grid-2">
        <div className="public-card">
          <CalendarCheck size={28} className="public-icon" />
          <h3>Online Appointment Booking</h3>
          <p>
            Choose an OPD department, select an approved doctor, pick a time slot,
            and receive an instant digital token number.
          </p>
        </div>

        <div className="public-card">
          <Clock size={28} className="public-icon" />
          <h3>Live Queue & Elderly Priority</h3>
          <p>
            Track how many patients are ahead of you with automatic priority support
            for senior citizens aged 60 and above.
          </p>
        </div>

        <div className="public-card">
          <Stethoscope size={28} className="public-icon" />
          <h3>Verified Doctors & Patients</h3>
          <p>
            Every Patient ID and Doctor NMC license is verified by the hospital
            administrator before portal access is granted.
          </p>
        </div>

        <div className="public-card">
          <ShieldCheck size={28} className="public-icon" />
          <h3>CureQ Digital ID Cards</h3>
          <p>
            Verified patients and doctors receive their own digital CureQ identity
            card with photo and registration details.
          </p>
        </div>
      </div>
    </div>
  )
}

export default HomePage
