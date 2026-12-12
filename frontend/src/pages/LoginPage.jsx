import {useState} from 'react'
import './LoginPage.css'
import cureqLogo from '../assets/images/cureq-logo.jpg'
function LoginPage() {
    const [identifier, setIdentifier] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    if (identifier.trim() === '') {
      setErrorMessage('Please enter your email or username.')
      return
    }

    if (password.trim() === '') {
      setErrorMessage('Please enter your password.')
      return
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.')
      return
    }

    setErrorMessage('')
    alert('Validation passed! Next we will connect this to FastAPI.')
  }
  return (
    <div className="login-page">
      <div className="login-card">
        {/* CureQ Branding & Logo Placeholder */}
        <div className="brand-header">
             <img src={cureqLogo} alt="CureQ Logo" className="brand-logo" />
          <p>Hospital Appointment & Queue Management System</p>
        </div>

        {/* Login Form */}
            <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="identifier">Email or Username</label>
            <input
              id="identifier"
              type="text"
              placeholder="e.g. doctor@cureq.com"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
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
              onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <button type="submit" className="login-btn">
            Login
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage