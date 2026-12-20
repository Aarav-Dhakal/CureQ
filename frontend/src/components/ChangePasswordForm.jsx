import { useState } from 'react' // Manages password change form inputs
import api, { extractErrorMessage } from '../services/api' // Authenticated Axios client
import { getPasswordError } from '../utils/passwordValidation' // Strong 8-char password check
import '../pages/LoginPage.css'

function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Validate current + new strong password and call protected /api/auth/change-password endpoint
  async function handleSubmit(event) {
    event.preventDefault()
    setSuccessMessage('')

    if (!currentPassword.trim()) {
      setErrorMessage('Please enter your current password.')
      return
    }
    const pwError = getPasswordError(newPassword)
    if (pwError) {
      setErrorMessage(pwError)
      return
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirm password do not match.')
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)
    try {
      const response = await api.post('/api/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      })
      setSuccessMessage(response.data.message)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Could not change password.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="login-form" style={{ maxWidth: '460px' }} onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="cp-current">Current Password</label>
        <input
          id="cp-current"
          type="password"
          placeholder="Enter current password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="cp-new">New Strong Password</label>
        <input
          id="cp-new"
          type="password"
          placeholder="Min 8 chars, upper, lower, number & symbol"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="cp-confirm">Confirm New Password</label>
        <input
          id="cp-confirm"
          type="password"
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
      </div>

      {errorMessage && <p className="error-message">{errorMessage}</p>}
      {successMessage && <p className="success-message">{successMessage}</p>}

      <button type="submit" className="login-btn" disabled={isSubmitting}>
        {isSubmitting ? 'Updating...' : 'Change Password'}
      </button>
    </form>
  )
}

export default ChangePasswordForm
