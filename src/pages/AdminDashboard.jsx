import { useState, useMemo, useEffect, useRef} from 'react'
import AdminStatsCard from '../components/AdminStatsCard'
import StatusBadge from '../components/StatusBadge'
import GruposTab from '../components/GruposTab'
import StatsTab from '../components/StatsTab'
import NotificacionBanner from '../components/NotificacionBanner'
import IncidentModal from '../components/IncidentModal'
import reportService from '../services/reportService'
import grupoService from '../services/grupoService'
 
/**
 * Panel de administración con 3 pestañas:
 * - Incidentes (RF-08, RF-09)
 * - Grupos (RF-10)
 * - Estadísticas (RF-11, RF-12)
 * + Alertas de demorados (RF-14)
 */
const AdminDashboard = ({ incidents, onLogout, onStatusChange }) => {
  const [tab, setTab] = useState('incidentes')
  const [grupos, setGrupos] = useState([])
  const [selectedIncident, setSelectedIncident] = useState(null)
 const [notificacionesAdmin, setNotificacionesAdmin] = useState([])
const prevIncidentsRef = useRef([])
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [mostrarBanner, setMostrarBanner] = useState(true)
 
  // Escuchar grupos en tiempo real
  useEffect(() => {
    const unsub = grupoService.onGruposChanged(setGrupos)
    return unsub
  }, [])

  useEffect(() => {
  const previos = prevIncidentsRef.current

  if (previos.length > 0 && incidents.length > previos.length) {

    const nuevos = incidents.filter(
      inc => !previos.some(p => p.id === inc.id)
    )

    if (nuevos.length > 0) {

      const notis = nuevos.map(inc => ({
        id: inc.id,
        mensaje: `${inc.author} reportó un incidente de tipo ${inc.type}`
      }))

      setNotificacionesAdmin(prev => [
        ...notis,
        ...prev
      ])
    }
  }

  prevIncidentsRef.current = incidents

}, [incidents])
 
  const metrics = useMemo(() => reportService.calculateMetrics(incidents), [incidents])
  const demorados = useMemo(() => reportService.getDelayedIncidents(incidents), [incidents])
 const cerrarNotificacionAdmin = (id) => {
  setNotificacionesAdmin((prev) =>
    prev.filter((n) => n.id !== id)
  )
}
  // Incidentes filtrados por estado (solo sin grupo en pestaña incidentes)
const incidentesFiltrados = useMemo(() => {
  if (filtroEstado === 'todos') return incidents

  return incidents.filter(
    (i) => i.status === filtroEstado
  )
}, [incidents, filtroEstado])
 
  const TIPOS_COLORS = {
    Baños: '#0E7A52',
    Electricidad: '#082142',
    Infraestructura: '#F6A800',
    Seguridad: '#E53935',
  }
 
  return (
    <main className="screen-shell admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div style={{ marginBottom: 8 }}>
          <p className="helper-text" style={{ margin: 0 }}>Uniamazonia Reporta</p>
          <strong style={{ fontSize: 15 }}>Panel Admin</strong>
        </div>
        {[
          { key: 'incidentes', label: 'Incidentes' },
          { key: 'grupos', label: 'Grupos' },
          { key: 'estadisticas', label: 'Estadísticas' },
        ].map(({ key, label }) => (
          <button
            key={key}
            className={tab === key ? 'active' : ''}
            onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
        <button className="secondary-button" onClick={onLogout} style={{ marginTop: 'auto' }}>
          Cerrar sesión
        </button>
      </aside>
 
      {/* Contenido principal */}
      <section className="admin-inner">
        {/* Banner de alertas demoradas (RF-14) */}
        {mostrarBanner && demorados.length > 0 && (
          <NotificacionBanner
            demorados={demorados}
            onCerrar={() => setMostrarBanner(false)}
          />
        )}
        
 
        {/* ── PESTAÑA INCIDENTES ── */}
        {tab === 'incidentes' && (
          <>
{notificacionesAdmin.length > 0 && (
  <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
    {notificacionesAdmin.map((n) => (
      <div
        key={n.id}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#EFF6FF',
          border: '1px solid #3B82F620',
          borderRadius: 14,
          padding: '10px 16px',
        }}
      >
        <span
          style={{
            fontSize: 13,
            color: '#1D4ED8',
            fontWeight: 600,
          }}
        >
          🔔 {n.mensaje}
        </span>

        <button
          onClick={() => cerrarNotificacionAdmin(n.id)}
          style={{
            background: 'none',
            border: 'none',
            color: '#1D4ED8',
            cursor: 'pointer',
            fontSize: 16,
          }}
        >
          ✕
        </button>
      </div>
    ))}
  </div>
)}
   
            <div className="admin-top">
              <div>
                <h1 className="page-title">Incidentes reportados</h1>
                <p className="page-subtitle">Gestiona y actualiza el estado de cada caso.</p>
              </div>
            </div>
 
            {/* Tarjetas rápidas */}
            <div className="stats-row">
              <AdminStatsCard title="Total" value={metrics.total} />
              <AdminStatsCard title="Pendientes" value={metrics.totals.reportado} />
              <AdminStatsCard title="En proceso" value={metrics.totals.en_proceso} />
              <AdminStatsCard title="Resueltos" value={metrics.totals.resuelto} />
            </div>
 
            {/* Filtros por estado */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { key: 'todos', label: 'Todos' },
                { key: 'reportado', label: 'Reportados' },
                { key: 'en_proceso', label: 'En proceso' },
                { key: 'resuelto', label: 'Resueltos' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  className={`filter-pill ${filtroEstado === key ? 'active' : ''}`}
                  onClick={() => setFiltroEstado(key)}>
                  {label}
                </button>
              ))}
            </div>
 
            {/* Lista de incidentes */}
            <div className="table-card" style={{ padding: 18 }}>
              <div className="admin-list">
                {incidentesFiltrados.length === 0 && (
                  <p className="helper-text" style={{ textAlign: 'center', padding: 20 }}>
                    No hay incidentes con este filtro.
                  </p>
                )}
                {incidentesFiltrados.map((incident) => {
                  const createdAt = incident.createdAt?.toDate
                    ? incident.createdAt.toDate()
                    : incident.createdAt ? new Date(incident.createdAt) : null
                  const fecha = createdAt
                    ? new Date(createdAt).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })
                    : 'Fecha desconocida'
 
                  return (
                    <div   key={incident.id}
  className="table-row"
  onClick={() => setSelectedIncident(incident)}
  style={{ cursor: 'pointer',transition: '0.2s' }}>
                      {/* Foto miniatura */}
                      {incident.imagenURL && (
                        <img
                          src={incident.imagenURL}
                          alt={incident.type}
                          style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 14 }}
                        />
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <h4 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span className="chart-swatch" style={{ background: TIPOS_COLORS[incident.type] }} />
                            {incident.type}
                          </h4>
                          <StatusBadge status={incident.status} />
                        </div>
                        <small style={{ display: 'block', color: '#64748B', margin: '4px 0' }}>
                          {incident.author} · {incident.ubicacionTexto || incident.location}
                        </small>
                        <small style={{ display: 'block', color: '#94A3B8', marginBottom: 8 }}>
                          {incident.description?.substring(0, 100)}{incident.description?.length > 100 ? '...' : ''}
                        </small>
                        <small style={{ color: '#94A3B8' }}>{fecha}</small>
                      </div>
                      <div className="table-actions">
                        <button
                          className="secondary-button"
                          style={{ width: 'auto', padding: '8px 14px', fontSize: 13 }}
                            onClick={(e) => { e.stopPropagation() 
                            onStatusChange(incident.id, 'en_proceso')}}>
                          En proceso
                        </button>
                        <button
                          className="secondary-button"
                          style={{ width: 'auto', padding: '8px 14px', fontSize: 13 }}
                            onClick={(e) => {e.stopPropagation()
                              onStatusChange(incident.id, 'resuelto')}}>
                          Resuelto
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
 
        {/* ── PESTAÑA GRUPOS ── */}
        {tab === 'grupos' && (
          <GruposTab
            incidents={incidents}
            grupos={grupos}
            adminId="admin"
          />
        )}
 
        {/* ── PESTAÑA ESTADÍSTICAS ── */}
        {tab === 'estadisticas' && (
          <StatsTab incidents={incidents} />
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
 
export default AdminDashboard
 