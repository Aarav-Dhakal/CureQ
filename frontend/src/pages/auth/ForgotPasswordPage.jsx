import { useState } from 'react' // Manages 3-step OTP recovery flow
import { Link, useNavigate } from 'react-router-dom' // Links back to Login
import { Eye, EyeOff } from 'lucide-react' // Show/hide password icons
import cureqLogo from '../../assets/images/cureq-logo.jpg' // CureQ logo
import api, { extractErrorMessage } from '../../services/api'
import {
  getPasswordChecks,
  getPasswordError,
  getPasswordStrength,
} from '../../utils/passwordValidation'
import '../LoginPage.css'
import './AuthForms.css'

function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1) // Step 1: Email, Step 2: 6-digit OTP, Step 3: New Password
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const passwordChecks = getPasswordChecks(newPassword)
  const passwordStrength = getPasswordStrength(newPassword)

  // Step 1: Request a 6-digit hashed OTP from FastAPI for the registered email
  async function handleRequestOtp(event) {
    event.preventDefault()
    setSuccessMessage('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please enter a valid registered email address.')
      return
    }
    setErrorMessage('')
    setIsSubmitting(true)
    try {
      const response = await api.post('/api/auth/forgot-password', { email: email.trim() })
      setSuccessMessage(response.data.message)
      setStep(2)
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Could not send OTP.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Step 2: Verify that the entered 6-digit OTP matches the hashed OTP in PostgreSQL
  async function handleVerifyOtp(event) {
    event.preventDefault()
    setSuccessMessage('')
    if (!/^\d{6}$/.test(otp.trim())) {
      setErrorMessage('Please enter the 6-digit OTP code.')
      return
    }
    setErrorMessage('')
    setIsSubmitting(true)
    try {
      const response = await api.post('/api/auth/verify-otp', {
        email: email.trim(),
        otp: otp.trim(),
      })
      setSuccessMessage(response.data.message)
      setStep(3)
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'OTP verification failed.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Step 3: Submit verified OTP and new strong password to update hashed_password in PostgreSQL
  async function handleResetPassword(event) {
    event.preventDefault()
    setSuccessMessage('')
    const pwError = getPasswordError(newPassword)
    if (pwError) {
      setErrorMessage(pwError)
      return
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }
    setErrorMessage('')
    setIsSubmitting(true)
    try {
      const response = await api.post('/api/auth/reset-password', {
        email: email.trim(),
        otp: otp.trim(),
        new_password: newPassword,
        confirm_password: confirmPassword,
      })
      setSuccessMessage(response.data.message)
      setTimeout(() => navigate('/login'), 1500)
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Password reset failed.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-header">
          <img src={cureqLogo} alt="CureQ Logo" className="brand-logo" />
          <h2>Forgot Password</h2>
          <p>
            {step === 1 && 'Step 1 of 3: Enter your registered email to receive a 6-digit OTP.'}
            {step === 2 && 'Step 2 of 3: Enter the 6-digit OTP sent to your email.'}
            {step === 3 && 'Step 3 of 3: Create a new strong password.'}
          </p>
        </div>

        {step === 1 && (
          <form className="login-form" onSubmit={handleRequestOtp} noValidate>
            <div className="form-group">
              <label htmlFor="fp-email">Registered Email</label>
              <input
                id="fp-email"
                type="email"
                placeholder="e.g. patient@cureq.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            {errorMessage && <p className="error-message">{errorMessage}</p>}
            {successMessage && <p className="success-message">{successMessage}</p>}

            <button type="submit" className="login-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Sending OTP...' : 'Send 6-Digit OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form className="login-form" onSubmit={handleVerifyOtp} noValidate>
            <div className="form-group">
              <label htmlFor="fp-otp">6-Digit OTP Code</label>
              <input
                id="fp-otp"
                type="text"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
              />
            </div>

            {errorMessage && <p className="error-message">{errorMessage}</p>}
            {successMessage && <p className="success-message">{successMessage}</p>}

            <button type="submit" className="login-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Verifying...' : 'Verify OTP'}
            </button>

            <button
              type="button"
              className="toggle-password-btn"
              style={{ padding: '10px' }}
              onClick={() => {
                setOtp('')
                setErrorMessage('')
                setSuccessMessage('')
                setStep(1)
              }}
            >
              Request New OTP
            </button>
          </form>
        )}

        {step === 3 && (
          <form className="login-form" onSubmit={handleResetPassword} noValidate>
            <div className="form-group">
              <label htmlFor="fp-new-password">New Password</label>
              <div className="password-wrapper">
                <input
                  id="fp-new-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 8 chars, strong password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {newPassword && (
                <div className="password-checklist-box">
                  <p className={`strength-inline strength-${passwordStrength.toLowerCase()}`}>
                    Password Strength: {passwordStrength}
                  </p>
                  <ul className="password-checklist">
                    <li className={passwordChecks.minLength ? 'passed' : ''}>At least 8 characters</li>
                    <li className={passwordChecks.hasUppercase ? 'passed' : ''}>One uppercase letter (A-Z)</li>
                    <li className={passwordChecks.hasLowercase ? 'passed' : ''}>One lowercase letter (a-z)</li>
                    <li className={passwordChecks.hasNumber ? 'passed' : ''}>One number (0-9)</li>
                    <li className={passwordChecks.hasSpecial ? 'passed' : ''}>One special character (@, #, $, !)</li>
                  </ul>
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="fp-confirm-password">Confirm New Password</label>
              <input
                id="fp-confirm-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </div>

            {errorMessage && <p className="error-message">{errorMessage}</p>}
            {successMessage && <p className="success-message">{successMessage}</p>}

            <button type="submit" className="login-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>
        )}

        <div className="login-links-footer">
          <p>
            Remembered your password? <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default ForgotPasswordPage
