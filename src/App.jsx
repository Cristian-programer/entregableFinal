import { useEffect, useState } from 'react'
import LoginPage from './pages/LoginPage'
import UserDashboard from './pages/UserDashboard'
import AdminDashboard from './pages/AdminDashboard'
import reportService from './services/reportService'
import './App.css'


function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [incidents, setIncidents] = useState([])

  // Cargar reportes en tiempo real desde Firestore
  useEffect(() => {
    const unsubscribe = reportService.onReportsChanged((reports) => {
      setIncidents(reports)
    })
    return unsubscribe
  }, [])

  // Simular carga inicial
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  const handleLoginSuccess = (userData) => {
    setUser(userData)
  }

  const handleLogout = () => {
    setUser(null)
  }

  const handleStatusChange = async (reportId, newStatus) => {
    await reportService.updateReportStatus(reportId, newStatus)
  }

  if (loading) {
    return (
      <div className="screen-shell centered-shell">
        <div className="auth-card">
          <p>Preparando la experiencia...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />
  }

  if (user.role === 'admin') {
    return (
      <AdminDashboard
        incidents={incidents}
        onLogout={handleLogout}
        onStatusChange={handleStatusChange}
      />
    )
  }

  return (
    <UserDashboard
      user={user}
      incidents={incidents}
      onLogout={handleLogout}
      onStatusChange={handleStatusChange}
    />
  )
}

export default App

