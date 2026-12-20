import { useState } from 'react' // Manages admin login inputs
import { Link, useNavigate } from 'react-router-dom' // Navigation after admin login
import { Eye, EyeOff } from 'lucide-react' // Show/hide password icons
import cureqLogo from '../../assets/images/cureq-logo.jpg' // CureQ logo
import api, { extractErrorMessage, saveAuthSession } from '../../services/api'
import '../LoginPage.css'

function AdminLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Authenticate Admin via FastAPI /api/auth/login and verify role is strictly ADMIN
  async function handleSubmit(event) {
    event.preventDefault() // Stop browser page reload

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter your administrator email and password.')
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const response = await api.post('/api/auth/login', {
        email: email.trim(),
        password,
      })
      const { access_token, user } = response.data

      // Block non-admin accounts from signing in on the hidden Admin login page
      if (user.role !== 'ADMIN') {
        setErrorMessage('Access denied. This login page is for Hospital Administrators only.')
        return
      }

      saveAuthSession(access_token, user) // Save Admin JWT token
      navigate('/admin/dashboard') // Redirect to Admin Verification Dashboard
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Admin login failed.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-header">
          <img src={cureqLogo} alt="CureQ Logo" className="brand-logo" />
          <h2>Administrator Login</h2>
          <p>Authorized CureQ Hospital Admin Portal Only</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="admin-email">Admin Email</label>
            <input
              id="admin-email"
              type="email"
              placeholder="e.g. admin@cureq.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">Password</label>
            <div className="password-wrapper">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter admin password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {errorMessage && <p className="error-message">{errorMessage}</p>}

          <button type="submit" className="login-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Verifying...' : 'Sign In as Admin'}
          </button>
        </form>

        <div className="login-links-footer">
          <p>
            Not an admin? <Link to="/login">Go to Patient / Doctor Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default AdminLoginPage
