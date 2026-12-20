import { Route, Routes } from 'react-router-dom' // Route definitions
import './App.css'
import Navbar from './components/Navbar' // Public top navigation bar
import ProtectedRoute from './components/ProtectedRoute' // Role-based route guard
import HomePage from './pages/public/HomePage' // Public landing page
import AboutPage from './pages/public/AboutPage' // Public about page
import ServicesPage from './pages/public/ServicesPage' // Public services page
import ContactPage from './pages/public/ContactPage' // Public contact page
import LoginPage from './pages/LoginPage' // Patient & Doctor login
import AdminLoginPage from './pages/auth/AdminLoginPage' // Hidden Admin login route
import PatientRegisterPage from './pages/auth/PatientRegisterPage' // Patient registration
import DoctorRegisterPage from './pages/auth/DoctorRegisterPage' // Doctor registration
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage' // 6-digit OTP reset
import PatientDashboard from './pages/patient/PatientDashboard' // Patient dashboard
import DoctorDashboard from './pages/doctor/DoctorDashboard' // Doctor dashboard
import AdminDashboard from './pages/admin/AdminDashboard' // Admin dashboard

function PublicWrapper({ children }) {
  return (
    <div>
      <Navbar />
      {children}
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicWrapper><HomePage /></PublicWrapper>} />
      <Route path="/about" element={<PublicWrapper><AboutPage /></PublicWrapper>} />
      <Route path="/services" element={<PublicWrapper><ServicesPage /></PublicWrapper>} />
      <Route path="/contact" element={<PublicWrapper><ContactPage /></PublicWrapper>} />
      <Route path="/login" element={<PublicWrapper><LoginPage /></PublicWrapper>} />
      <Route path="/admin/login" element={<PublicWrapper><AdminLoginPage /></PublicWrapper>} />
      <Route path="/register/patient" element={<PublicWrapper><PatientRegisterPage /></PublicWrapper>} />
      <Route path="/register/doctor" element={<PublicWrapper><DoctorRegisterPage /></PublicWrapper>} />
      <Route path="/forgot-password" element={<PublicWrapper><ForgotPasswordPage /></PublicWrapper>} />

      <Route
        path="/patient/dashboard"
        element={
          <ProtectedRoute allowedRole="PATIENT">
            <PatientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/dashboard"
        element={
          <ProtectedRoute allowedRole="DOCTOR">
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App
