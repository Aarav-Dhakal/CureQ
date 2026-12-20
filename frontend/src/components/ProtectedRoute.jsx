import { Navigate } from 'react-router-dom' // Redirects unauthorized users
import {
  getDashboardPathByRole,
  getSavedUser,
  getToken,
} from '../services/api'

function ProtectedRoute({ allowedRole, children }) {
  const token = getToken() // Check if JWT token exists
  const user = getSavedUser() // Read stored user role

  if (!token || !user) {
    return <Navigate to="/login" replace /> // Send unauthenticated visitors to Login
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace /> // Keep user on their own role dashboard
  }

  return children // Render protected page
}

export default ProtectedRoute
