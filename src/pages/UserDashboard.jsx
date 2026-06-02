import { useState, useEffect, useRef } from 'react'
import useReportForm from '../hooks/useReportForm'
import reportService from '../services/reportService'
import IncidentCard from '../components/IncidentCard'
import IncidentModal from '../components/IncidentModal'
import { INCIDENT_TYPES, STATUS_OPTIONS } from '../utils/constants'
 
/**
 * Panel de usuario con notificaciones en tiempo real (RF-13)
 * cuando el admin cambia el estado de sus incidentes
 */
const UserDashboard = ({ user, incidents, onLogout, onStatusChange }) => {
  const [page, setPage] = useState('list')
  const [statusFilter, setStatusFilter] = useState('reportado')
  const [submitLoading, setSubmitLoading] = useState(false)
  const [notificaciones, setNotificaciones] = useState([])
  const [selectedIncident, setSelectedIncident] = useState(null)
  const prevIncidentsRef = useRef([])
 
  const {
    form, error, setError, updateField,
    handlePhotoUpload, requestLocation, validate, reset,
  } = useReportForm()
 
  // RF-13: detectar cambios de estado en incidentes del usuario actual → notificar
  useEffect(() => {
    const misIncidentes = incidents.filter(
      (i) => i.author === user.email || i.usuarioId === user.email
    )
    const previos = prevIncidentsRef.current
 
    if (previos.length > 0) {
      const nuevasNotis = []
      misIncidentes.forEach((inc) => {
        const anterior = previos.find((p) => p.id === inc.id)
        if (anterior && anterior.status !== inc.status) {
          const labels = { reportado: 'Reportado', en_proceso: 'En proceso', resuelto: 'Resuelto' }
          nuevasNotis.push({
            id: Date.now() + inc.id,
            mensaje: `Tu reporte "${inc.type}" cambió a: ${labels[inc.status] || inc.status}`,
            status: inc.status,
          })
        }
      })
      if (nuevasNotis.length > 0) {
        setNotificaciones((prev) => [...nuevasNotis, ...prev].slice(0, 5))
      }
    }
 
    prevIncidentsRef.current = misIncidentes
  }, [incidents, user.email])
 
  const handleSubmitReport = async () => {
    if (!validate()) return
    setSubmitLoading(true)
 
    const result = await reportService.createReport({
      type: form.type,
      description: form.description,
      photoData: form.photoData,
      location: form.location,
      gpsCoords: form.gpsCoords,
      author: user.email,
      usuarioId: user.email,
    })
 
    if (result.success) {
      reset()
      setPage('list')
      setError('')
    } else {
      setError(result.error)
    }
    setSubmitLoading(false)
  }
 
  // Solo mostrar incidentes del usuario logueado
  const misIncidentes = incidents.filter(
    (i) => i.author === user.email || i.usuarioId === user.email
  )
  const filteredIncidents = misIncidentes.filter((i) => i.status === statusFilter)
 
  const cerrarNotificacion = (id) => {
    setNotificaciones((prev) => prev.filter((n) => n.id !== id))
  }
 
  return (
    <main className="screen-shell user-layout">
      <header className="topbar">
        <div>
          <p className="helper-text">Bienvenido a Uniamazonia Reporta</p>
          <h2>Panel de usuario — {user.email}</h2>
        </div>
        <button className="secondary-button danger" style={{ width: 'auto' }} onClick={onLogout}>
          Salir
        </button>
      </header>
 
      {/* RF-13: Notificaciones de cambios de estado */}
      {notificaciones.length > 0 && (
        <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
          {notificaciones.map((n) => {
            const bg = n.status === 'resuelto' ? '#ECFFF0' : n.status === 'en_proceso' ? '#FFF7EA' : '#FFF1F0'
            const color = n.status === 'resuelto' ? '#0E7A52' : n.status === 'en_proceso' ? '#854D0E' : '#991B1B'
            return (
              <div key={n.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: bg, border: `1px solid ${color}20`, borderRadius: 14,
                padding: '10px 16px',
              }}>
                <span style={{ fontSize: 13, color, fontWeight: 600 }}>🔔 {n.mensaje}</span>
                <button
                  onClick={() => cerrarNotificacion(n.id)}
                  style={{ background: 'none', border: 'none', color, cursor: 'pointer', fontSize: 16 }}>
                  ✕
                </button>
              </div>
            )
          })}
        </div>
      )}
 
      <section className="form-card">
        {/* Tabs */}
        <div className="list-header">
          <button
            className={`filter-pill ${page === 'list' ? 'active' : ''}`}
            onClick={() => setPage('list')}>
            Mis Reportes ({misIncidentes.length})
          </button>
          <button
            className={`filter-pill ${page === 'report' ? 'active' : ''}`}
            onClick={() => setPage('report')}>
            + Nuevo Reporte
          </button>
        </div>
 
        {/* Vista de lista */}
        {page === 'list' && (
          <>
            <div className="filter-row" style={{ marginBottom: 14 }}>
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  className={`filter-pill ${statusFilter === option.key ? 'active' : ''}`}
                  onClick={() => setStatusFilter(option.key)}>
                  {option.label}
                </button>
              ))}
            </div>
            <div className="incident-list">
              {filteredIncidents.length > 0 ? (
                filteredIncidents.map((incident) => (
                  <IncidentCard key={incident.id} incident={incident} isAdmin={false} onOpen={setSelectedIncident}/>
                ))
              ) : (
                <div className="card" style={{ padding: 20, textAlign: 'center' }}>
                  <h3>No hay reportes con este estado</h3>
                  <p className="helper-text">Presiona "Nuevo Reporte" para enviar una solicitud.</p>
                </div>
              )}
            </div>
          </>
        )}
 
        {/* Formulario de nuevo reporte */}
        {page === 'report' && (
          <div style={{ padding: '4px 0' }}>
            <h1 className="page-title">Reportar Incidente</h1>
            <p className="page-subtitle">Describe el problema con detalle.</p>
 
            <div className="field-group">
              <label>
                Tipo de Incidente
                <select
                  className="select-field"
                  value={form.type}
                  onChange={(e) => updateField('type', e.target.value)}
                  disabled={submitLoading}>
                  {INCIDENT_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </label>
            </div>
 
            <div className="field-group">
              <label>
                Descripción detallada
                <textarea
                  className="textarea-field"
                  placeholder="Describe qué ocurrió, dónde y cuándo"
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  disabled={submitLoading}
                />
              </label>
            </div>
 
            <div className="field-group upload-zone">
              <div className="upload-preview">
                {form.photoData ? (
                  <img src={form.photoData} alt="Vista previa" />
                ) : (
                  <>
                    <strong>Adjuntar Fotografía *</strong>
                    <span className="helper-text">Toma una foto o selecciona desde galería.</span>
                  </>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                disabled={submitLoading}
              />
            </div>
 
            <div className="location-card">
              <div className="location-row">
                <div className="switch-wrapper">
                  <span>Usar GPS</span>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={form.useGps}
                      onChange={(e) => updateField('useGps', e.target.checked)}
                      disabled={submitLoading}
                    />
                    <span className="switch-handle" />
                  </label>
                </div>
                <button
                  className="secondary-button"
                  style={{ width: 'auto', padding: '8px 14px' }}
                  type="button"
                  onClick={requestLocation}
                  disabled={submitLoading}>
                  Actualizar
                </button>
              </div>
              <div className="field-group" style={{ marginTop: 12 }}>
                <label>
                  Ubicación
                  <input
                    className="input-field"
                    type="text"
                    placeholder="Edificio, aula o referencia"
                    value={form.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    disabled={submitLoading}
                  />
                </label>
              </div>
            </div>
 
            {error && <p className="error-text" style={{ marginTop: 10 }}>{error}</p>}
 
            <div className="footer-bar">
              <button className="primary-button" onClick={handleSubmitReport} disabled={submitLoading}>
                {submitLoading ? 'Enviando...' : 'Enviar Reporte'}
              </button>
              <button className="secondary-button danger" onClick={() => setPage('list')} disabled={submitLoading}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </section>
      {selectedIncident && (
  <IncidentModal
    incident={selectedIncident}
    onClose={() => setSelectedIncident(null)}
  />
)}
    </main>
  )
}
 
export default UserDashboard