import { useState } from 'react' // Manages doctor registration fields and files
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

function DoctorRegisterPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    gender: '',
    email: '',
    phone: '',
    address: '',
    medicalQualification: '',
    specialization: '',
    nmcRegistrationNumber: '',
    password: '',
    confirmPassword: '',
  })

  const [medicalLicense, setMedicalLicense] = useState(null) // Uploaded license file
  const [profilePhoto, setProfilePhoto] = useState(null) // Optional photo for CureQ Doctor ID Card
  const [consentChecked, setConsentChecked] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const calculatedAge = calculateAgeFromDob(formData.dob)
  const passwordChecks = getPasswordChecks(formData.password)
  const passwordStrength = getPasswordStrength(formData.password)

  // Update the matching field in formData when the user types
  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Validate doctor credentials and upload FormData (text + NMC medical license + profile photo) to FastAPI
  async function handleSubmit(event) {
    event.preventDefault()
    setSuccessMessage('')

    if (formData.fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name.')
      return
    }
    if (!formData.dob || calculatedAge === null || calculatedAge < 18) {
      setErrorMessage('Please enter a valid date of birth.')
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
      setErrorMessage('Please enter your clinic or home address.')
      return
    }
    if (!formData.medicalQualification.trim() || !formData.specialization.trim()) {
      setErrorMessage('Please enter your medical qualification and specialization.')
      return
    }
    if (!formData.nmcRegistrationNumber.trim()) {
      setErrorMessage('Please enter your Nepal Medical Council (NMC) registration number.')
      return
    }
    if (!medicalLicense) {
      setErrorMessage('Please upload your Medical License document (JPG, PNG, or PDF).')
      return
    }
    if (!profilePhoto) {
      setErrorMessage('Please upload your profile photo for your CureQ Doctor ID Card.')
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
      setErrorMessage('Please confirm the verification consent checkbox.')
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const payload = new FormData()
      payload.append('full_name', formData.fullName.trim())
      payload.append('dob', formData.dob)
      payload.append('gender', formData.gender)
      payload.append('email', formData.email.trim())
      payload.append('phone', formData.phone.trim())
      payload.append('address', formData.address.trim())
      payload.append('medical_qualification', formData.medicalQualification.trim())
      payload.append('specialization', formData.specialization.trim())
      payload.append('nmc_registration_number', formData.nmcRegistrationNumber.trim())
      payload.append('password', formData.password)
      payload.append('confirm_password', formData.confirmPassword)
      payload.append('medical_license', medicalLicense)
      if (profilePhoto) {
        payload.append('profile_photo', profilePhoto)
      }

      const response = await api.post('/api/auth/register/doctor', payload)
      setSuccessMessage(
        `${response.data.message} Card ID assigned: ${response.data.user.card_id}`
      )
    } catch (error) {
      setErrorMessage(extractErrorMessage(error, 'Doctor registration failed.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-page-wrapper">
      <div className="auth-wide-card">
        <div className="brand-header">
          <img src={cureqLogo} alt="CureQ Logo" className="brand-logo" />
          <h2>Doctor Registration</h2>
          <p>Submit your medical credentials and NMC license for Admin verification.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-grid-2">
            <div className="form-group">
              <label htmlFor="doc-fullName">Full Name</label>
              <input
                id="doc-fullName"
                name="fullName"
                type="text"
                placeholder="e.g. Dr. Ramesh Adhikari"
                value={formData.fullName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="doc-dob">Date of Birth</label>
              <input
                id="doc-dob"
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
              <label htmlFor="doc-gender">Gender</label>
              <select
                id="doc-gender"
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
              <label htmlFor="doc-email">Email Address</label>
              <input
                id="doc-email"
                name="email"
                type="email"
                placeholder="e.g. doctor@cureq.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="doc-phone">Phone Number</label>
              <input
                id="doc-phone"
                name="phone"
                type="tel"
                placeholder="e.g. 9800000002"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="doc-address">Address</label>
              <input
                id="doc-address"
                name="address"
                type="text"
                placeholder="e.g. Itahari-4, Sunsari"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="medicalQualification">Medical Qualification</label>
              <input
                id="medicalQualification"
                name="medicalQualification"
                type="text"
                placeholder="e.g. MBBS, MD Cardiology"
                value={formData.medicalQualification}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="specialization">Specialization / OPD Department</label>
              <input
                id="specialization"
                name="specialization"
                type="text"
                placeholder="e.g. Cardiology"
                value={formData.specialization}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="nmcRegistrationNumber">NMC Registration Number</label>
              <input
                id="nmcRegistrationNumber"
                name="nmcRegistrationNumber"
                type="text"
                placeholder="e.g. NMC-14528"
                value={formData.nmcRegistrationNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="medicalLicense">Upload Medical License (JPG/PNG/PDF)</label>
              <input
                id="medicalLicense"
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(event) => setMedicalLicense(event.target.files?.[0] || null)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="doc-profilePhoto">Profile Photo for Doctor Card (JPG/PNG)</label>
              <input
                id="doc-profilePhoto"
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={(event) => setProfilePhoto(event.target.files?.[0] || null)}
              />
            </div>
          </div>

          <div className="auth-grid-2">
            <div className="form-group">
              <label htmlFor="doc-password">Password</label>
              <div className="password-wrapper">
                <input
                  id="doc-password"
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
              <label htmlFor="doc-confirmPassword">Confirm Password</label>
              <div className="password-wrapper">
                <input
                  id="doc-confirmPassword"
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
              I confirm my NMC registration details are accurate and consent to Admin verification.
            </span>
          </label>

          {errorMessage && <p className="error-message">{errorMessage}</p>}
          {successMessage && <p className="success-message">{successMessage}</p>}

          <button type="submit" className="login-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting Registration...' : 'Register as Doctor'}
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

export default DoctorRegisterPage
