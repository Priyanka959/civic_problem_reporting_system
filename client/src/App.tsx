import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Role } from '@/types'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import ToastProvider from '@/components/ui/Toast'

// Public pages
import LandingPage from '@/pages/LandingPage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'

// Citizen pages
import CitizenDashboard from '@/pages/citizen/CitizenDashboard'
import SubmitComplaint from '@/pages/citizen/SubmitComplaint'
import ComplaintDetail from '@/pages/citizen/ComplaintDetail'

// Officer pages
import OfficerPanel from '@/pages/officer/OfficerPanel'
import OfficerComplaintDetail from '@/pages/officer/OfficerComplaintDetail'

// Admin pages
import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminComplaints from '@/pages/admin/AdminComplaints'
import AdminOfficers from '@/pages/admin/AdminOfficers'
import { EmergencyBanner } from '@/components/complaint/EmergencyBanner'

const App = () => {
  return (
    <BrowserRouter>
      <ToastProvider />
      <EmergencyBanner />
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Citizen */}
        <Route
          path="/citizen"
          element={
            <ProtectedRoute role={Role.CITIZEN}>
              <CitizenDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citizen/submit"
          element={
            <ProtectedRoute role={Role.CITIZEN}>
              <SubmitComplaint />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citizen/complaints/:id"
          element={
            <ProtectedRoute role={Role.CITIZEN}>
              <ComplaintDetail />
            </ProtectedRoute>
          }
        />

        {/* Officer */}
        <Route
          path="/officer"
          element={
            <ProtectedRoute role={Role.OFFICER}>
              <OfficerPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/officer/complaints/:id"
          element={
            <ProtectedRoute role={Role.OFFICER}>
              <OfficerComplaintDetail />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role={Role.ADMIN}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <ProtectedRoute role={Role.ADMIN}>
              <AdminComplaints />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/officers"
          element={
            <ProtectedRoute role={Role.ADMIN}>
              <AdminOfficers />
            </ProtectedRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
