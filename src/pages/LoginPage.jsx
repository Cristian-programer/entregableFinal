import { useState } from 'react'
import authService from '../services/authService'

export const LoginPage = ({ onLoginSuccess }) => {
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Por favor completa todos los campos')
      return
    }

    setError('')
    setLoading(true)

    const result = await authService.login(email, password)

    if (result.success) {
      onLoginSuccess({
        email: result.email,
        role: result.role,
        userData: result.userData || result.adminData,
      })
    } else {
      setError(result.error)
    }

    setLoading(false)
  }

  const handleRegister = async () => {
    if (!email.trim() || !password) {
      setError('Por favor completa todos los campos')
      return
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    setError('')
    setLoading(true)

    const result = await authService.register(email, password)

    if (result.success) {
      setError('')
      setAuthMode('login')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setError(result.message)
    } else {
      setError(result.error)
    }

    setLoading(false)
  }

  return (
    <main className="auth-fullscreen">
      <section className="auth-card">
        <div className="brand-mark">U</div>
        <h1 className="brand-title">Uniamazonia Reporta</h1>
        <p className="brand-subtitle">Plataforma de reportes del campus</p>

        <div className="segment-control" role="tablist">
          <button
            className={authMode === 'login' ? 'active' : ''}
            onClick={() => {
              setAuthMode('login')
              setError('')
            }}
          >
            Iniciar Sesión
          </button>
          <button
            className={authMode === 'register' ? 'active' : ''}
            onClick={() => {
              setAuthMode('register')
              setError('')
            }}
          >
            Registrarse
          </button>
        </div>

        <div className="field-group">
          <label>
            Correo institucional
            <input
              className="input-field"
              type="email"
              placeholder="tu@uniamazonia.edu.co"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </label>
        </div>

        <div className="field-group">
          <label>
            Contraseña
            <input
              className="input-field"
              type="password"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </label>
        </div>

        {authMode === 'register' && (
          <div className="field-group">
            <label>
              Confirmar contraseña
              <input
                className="input-field"
                type="password"
                placeholder="********"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
            </label>
          </div>
        )}

        {error && <p className={`error-text ${authMode === 'register' && !error.includes('exitoso') ? '' : ''}`}>{error}</p>}

        {authMode === 'login' ? (
          <button className="primary-button" onClick={handleLogin} disabled={loading}>
            {loading ? 'Cargando...' : 'Ingresar'}
          </button>
        ) : (
          <button className="primary-button" onClick={handleRegister} disabled={loading}>
            {loading ? 'Registrando...' : 'Crear cuenta'}
          </button>
        )}

        <button
          className="secondary-button danger login"
          onClick={() => window.alert('Recupera tu contraseña contactando al soporte universitario')}
          disabled={loading}
        >
          ¿Olvidaste tu contraseña?
        </button>
        <p className="helper-text">
          Al registrarte aceptas los términos y condiciones de Uniamazonia.
        </p>
      </section>
    </main>
  )
}

export default LoginPage
