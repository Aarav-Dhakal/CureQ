import { useState } from 'react' // Manages simple contact form state
import { Mail, MapPin, Phone } from 'lucide-react' // Contact icons
import '../LoginPage.css'
import './PublicPages.css'

function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [feedback, setFeedback] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFeedback('Please fill in your name, email, and message.')
      return
    }
    setFeedback('Thank you! Your message has been received by the CureQ helpdesk.')
    setName('')
    setEmail('')
    setMessage('')
  }

  return (
    <div className="public-container">
      <h1 className="public-heading">Contact Hospital Helpdesk</h1>
      <p className="public-subtext">
        Need help with OPD registration, verification, or appointment booking?
      </p>

      <div className="public-grid-2">
        <div className="public-card">
          <h3>CureQ Support Desk</h3>
          <ul className="contact-info-list">
            <li>
              <MapPin size={18} className="public-icon" style={{ marginBottom: 0 }} />
              <span>OPD Helpdesk, Hospital Block A, Dharan</span>
            </li>
            <li>
              <Phone size={18} className="public-icon" style={{ marginBottom: 0 }} />
              <span>+977-025-555123</span>
            </li>
            <li>
              <Mail size={18} className="public-icon" style={{ marginBottom: 0 }} />
              <span>support@cureq.com</span>
            </li>
          </ul>
        </div>

        <form className="public-card login-form" onSubmit={handleSubmit}>
          <h3>Send a Message</h3>
          <div className="form-group">
            <label htmlFor="c-name">Full Name</label>
            <input
              id="c-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="c-email">Email Address</label>
            <input
              id="c-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="c-msg">Message</label>
            <textarea
              id="c-msg"
              rows="3"
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }}
              placeholder="Write your question..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>
          {feedback && <p className="success-message">{feedback}</p>}
          <button type="submit" className="login-btn">
            Send Inquiry
          </button>
        </form>
      </div>
    </div>
  )
}

export default ContactPage
