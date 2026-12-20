import { useState } from 'react' // Manages registration inputs and file state
import { Link } from 'react-router-dom' // Navigation link to Login
import { Eye, EyeOff } from 'lucide-react' // Show/hide password icons
import cureqLogo from '../../assets/images/cureq-logo.jpg' // CureQ logo
import api, { extractErrorMessage } from '../../services/api' // Axios backend client
import {
  calculateAgeFromDob,
  getPasswordChecks,
  getPasswordError,
  getPasswordStrength,
} from '../../utils/passwordValidation'
import '../LoginPage.css'
import './AuthForms.css'

function PatientRegisterPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    gender: '',
    email: '',
    phone: '',
    address: '',
    identityDocType: 'Citizenship',
    identityDocNumber: '',
    password: '',
    confirmPassword: '',
  })

  const [identityDocument, setIdentityDocument] = useState(null) // Uploaded ID file
  const [profilePhoto, setProfilePhoto] = useState(null) // Optional photo for CureQ Patient ID Card
  const [consentChecked, setConsentChecked] = useState(false) // Privacy & document consent
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const calculatedAge = calculateAgeFromDob(formData.dob) // Live age preview from DOB
  const passwordChecks = getPasswordChecks(formData.password)
  const passwordStrength = getPasswordStrength(formData.password)

  // Update the matching field in formData when the user types
  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Validate all patient fields and upload FormData (text + ID document + profile photo) to FastAPI
  async function handleSubmit(event) {
    event.preventDefault()
    setSuccessMessage('')

    if (formData.fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name.')
      return
    }
    if (!formData.dob || calculatedAge === null || calculatedAge < 1) {
      setErrorMessage('Please enter a valid date of birth (minimum age 1 year).')
      return
    }
    if (!formData.gender) {
      setErrorMessage('Please select your gender.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setErrorMessage('Please enter a valid email address.')
      return
    }
    if (formData.phone.trim().length < 7) {
      setErrorMessage('Please enter a valid phone number.')
      return
    }
    if (formData.address.trim().length < 3) {
      setErrorMessage('Please enter your address.')
      return
    }
    if (!formData.identityDocNumber.trim()) {
      setErrorMessage('Please enter your Citizenship / National ID document number.')
      return
    }
    if (!identityDocument) {
      setErrorMessage('Please upload your Citizenship / National ID document (JPG, PNG, or PDF).')
      return
    }
    if (!profilePhoto) {
      setErrorMessage('Please upload your profile photo for your CureQ Patient ID Card.')
      return
    }

    const passwordError = getPasswordError(formData.password)
    if (passwordError) {
      setErrorMessage(passwordError)
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Password and confirm password do not match.')
      return
    }
    if (!consentChecked) {
      setErrorMessage('Please agree to the document verification and privacy consent.')
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      // Build multipart/form-data payload so files and text fields upload together
      const payload = new FormData()
      payload.append('full_name', formData.fullName.trim())
      payload.append('dob', formData.dob)
      payload.append('gender', formData.gender)
      payload.append('email', formData.email.trim())
      payload.append('phone', formData.phone.trim())
      payload.append('address', formData.address.trim())
      payload.append('identity_doc_type', formData.identityDocType)
      payload.append('identity_doc_number', formData.identityDocNumber.trim())
      payload.append('password', formData.password)
      payload.append('confirm_password', formData.confirmPassword)
      payload.append('identity_document', identityDocument)
      if (profilePhoto) {
        payload.append('profile_photo', profilePhoto)
      }

      const response = await api.post('/api/auth/register/patient', payload)
      setSuccessMessage(
        `${response.data.message} Card ID assigned: ${response.data.user.card_id}`
      )
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Patient registration failed.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-page-wrapper">
      <div className="auth-wide-card">
        <div className="brand-header">
          <img src={cureqLogo} alt="CureQ Logo" className="brand-logo" />
          <h2>Patient Registration</h2>
          <p>Submit your details and ID document for hospital verification.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-grid-2">
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="e.g. Sita Sharma"
                value={formData.fullName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dob">Date of Birth</label>
              <input
                id="dob"
                name="dob"
                type="date"
                value={formData.dob}
                onChange={handleChange}
              />
              {calculatedAge !== null && calculatedAge >= 0 && (
                <span className="field-hint">Calculated Age: {calculatedAge} years</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="e.g. sita@cureq.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="e.g. 9800000001"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="address">Address</label>
              <input
                id="address"
                name="address"
                type="text"
                placeholder="e.g. Dharan-18, Sunsari"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="identityDocType">Identity Card Type</label>
              <select
                id="identityDocType"
                name="identityDocType"
                value={formData.identityDocType}
                onChange={handleChange}
              >
                <option value="Citizenship">Citizenship Certificate</option>
                <option value="National ID">National Identity Card</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="identityDocNumber">Document Number</label>
              <input
                id="identityDocNumber"
                name="identityDocNumber"
                type="text"
                placeholder="e.g. 14-01-75-12345"
                value={formData.identityDocNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="identityDocument">Upload ID Document (JPG/PNG/PDF)</label>
              <input
                id="identityDocument"
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(event) => setIdentityDocument(event.target.files?.[0] || null)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="profilePhoto">Profile Photo for Patient Card (JPG/PNG)</label>
              <input
                id="profilePhoto"
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={(event) => setProfilePhoto(event.target.files?.[0] || null)}
              />
            </div>
          </div>

          <div className="auth-grid-2">
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 8 chars, strong password"
                  value={formData.password}
                  onChange={handleChange}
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

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="password-wrapper">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          {formData.password && (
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

          <label className="consent-row">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(event) => setConsentChecked(event.target.checked)}
            />
            <span>
              I consent to CureQ securely storing my identity document and profile photo for hospital Admin verification.
            </span>
          </label>

          {errorMessage && <p className="error-message">{errorMessage}</p>}
          {successMessage && <p className="success-message">{successMessage}</p>}

          <button type="submit" className="login-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting Registration...' : 'Register as Patient'}
          </button>
        </form>

        <div className="login-links-footer">
          <p>
            Already approved? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default PatientRegisterPage
