import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminPage from './pages/AdminPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import ExplorePage from './pages/ExplorePage.jsx'
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotificationsPage from './pages/NotificationsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import RequestsPage from './pages/RequestsPage.jsx'
import SkillsPage from './pages/SkillsPage.jsx'
import './App.css'

function StudentArea({ children }) {
  return (
    <ProtectedRoute role="STUDENT">
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  )
}

function AdminArea({ children }) {
  return (
    <ProtectedRoute role="ADMIN">
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<StudentArea><DashboardPage /></StudentArea>} />
      <Route path="/explore" element={<StudentArea><ExplorePage /></StudentArea>} />
      <Route path="/skills" element={<StudentArea><SkillsPage /></StudentArea>} />
      <Route path="/requests" element={<StudentArea><RequestsPage /></StudentArea>} />
      <Route path="/notifications" element={<StudentArea><NotificationsPage /></StudentArea>} />
      <Route path="/profile" element={<StudentArea><ProfilePage /></StudentArea>} />
      <Route path="/admin" element={<AdminArea><AdminPage /></AdminArea>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
