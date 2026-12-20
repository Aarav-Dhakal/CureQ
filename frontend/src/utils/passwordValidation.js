// Password strength and age calculation helpers shared across auth forms

export function getPasswordChecks(password) {
  return {
    minLength: password.length >= 8, // At least 8 characters
    hasUppercase: /[A-Z]/.test(password), // At least one uppercase letter
    hasLowercase: /[a-z]/.test(password), // At least one lowercase letter
    hasNumber: /[0-9]/.test(password), // At least one digit
    hasSpecial: /[^A-Za-z0-9]/.test(password), // At least one symbol
  }
}

export function getPasswordStrength(password) {
  if (!password) return '' // No indicator when input is empty
  const checks = getPasswordChecks(password)
  const passedCount = Object.values(checks).filter(Boolean).length
  if (passedCount <= 2) return 'Weak'
  if (passedCount <= 4) return 'Medium'
  return 'Strong'
}

export function getPasswordError(password) {
  if (!password.trim()) return 'Please enter your password.'
  const checks = getPasswordChecks(password)
  if (!checks.minLength) return 'Password must be at least 8 characters long.'
  if (!checks.hasUppercase) return 'Password must include an uppercase letter (A-Z).'
  if (!checks.hasLowercase) return 'Password must include a lowercase letter (a-z).'
  if (!checks.hasNumber) return 'Password must include a number (0-9).'
  if (!checks.hasSpecial) return 'Password must include a special character (@, #, $, !).'
  return ''
}

export function calculateAgeFromDob(dobString) {
  if (!dobString) return null // Return null if no DOB selected yet
  const dob = new Date(dobString)
  if (Number.isNaN(dob.getTime())) return null

  const today = new Date()
  let age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1 // Subtract 1 if birthday has not passed this year
  }
  return age
}
