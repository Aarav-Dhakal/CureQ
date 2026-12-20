import { useState } from 'react' // Manages form inputs and UI state
import { Link, useNavigate } from 'react-router-dom' // Links and redirect after login
import { Eye, EyeOff } from 'lucide-react' // Show/hide password icons
import cureqLogo from '../assets/images/cureq-logo.jpg' // CureQ logo
import api, {
  extractErrorMessage,
  getDashboardPathByRole,
  saveAuthSession,
} from '../services/api'
import {
  getPasswordChecks,
  getPasswordStrength,
} from '../utils/passwordValidation'
import './LoginPage.css'

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('') // Login email input
  const [password, setPassword] = useState('') // Login password input
  const [showPassword, setShowPassword] = useState(false) // Toggle password visibility
  const [errorMessage, setErrorMessage] = useState('') // Validation or backend error
  const [isSubmitting, setIsSubmitting] = useState(false) // Disables button while calling API

  const passwordChecks = getPasswordChecks(password)
  const passwordStrength = getPasswordStrength(password)

  async function handleSubmit(event) {
    event.preventDefault() // Prevent default browser form reload

    // Frontend form validation before sending request to FastAPI
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.')
      return
    }
    if (!password.trim()) {
      setErrorMessage('Please enter your password.')
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      // Send POST request via Axios to FastAPI /api/auth/login
      const response = await api.post('/api/auth/login', {
        email: trimmedEmail,
        password,
      })
      const { access_token, user } = response.data // Extract JWT token and user details
      saveAuthSession(access_token, user) // Save JWT token and user info in localStorage
      navigate(getDashboardPathByRole(user.role)) // Redirect based on PATIENT, DOCTOR, or ADMIN role
    } catch (error) {
      // Show backend error message (401 invalid credentials, 403 pending/rejected, 429 locked)
      setErrorMessage(extractErrorMessage(error, 'Login failed. Please check your credentials.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-header">
          <img src={cureqLogo} alt="CureQ Logo" className="brand-logo" />
          <p>Hospital Appointment & Queue Management System</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="e.g. patient@cureq.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className="toggle-password-btn"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {password && (
              <p className={`strength-inline strength-${passwordStrength.toLowerCase()}`}>
                Strength: {passwordStrength} ({passwordChecks.minLength ? '8+ chars' : 'under 8 chars'})
              </p>
            )}
          </div>

          {errorMessage && <p className="error-message">{errorMessage}</p>}

          <button type="submit" className="login-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="login-links-footer">
          <p>
            <Link to="/forgot-password">Forgot password?</Link>
          </p>
          <p>
            New Patient? <Link to="/register/patient">Register as Patient</Link>
          </p>
          <p>
            New Doctor? <Link to="/register/doctor">Register as Doctor</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
