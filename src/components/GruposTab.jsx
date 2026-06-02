import { useState } from 'react'
import StatusBadge from './StatusBadge'
import grupoService from '../services/grupoService'
 
/**
 * Pestaña de incidentes agrupados (RF-10)
 * Permite seleccionar incidentes y agruparlos, y cambiar estado al grupo completo.
 */
const GruposTab = ({ incidents, grupos, adminId }) => {
  const [seleccionados, setSeleccionados] = useState([])
  const [modo, setModo] = useState('ver') // 'ver' | 'seleccionar'
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
 
  // Incidentes sin grupo aún
  const sinGrupo = incidents.filter((i) => !i.grupoId)
  // Incidentes con grupo
  const conGrupo = incidents.filter((i) => i.grupoId)
 
  const toggleSeleccion = (id) => {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }
 
  const handleAgrupar = async () => {
    if (seleccionados.length < 2) {
      setMsg('Selecciona al menos 2 incidentes para agrupar')
      return
    }
 
    const primerTipo = incidents.find((i) => i.id === seleccionados[0])?.type || 'General'
    setLoading(true)
    const result = await grupoService.crearGrupo(seleccionados, adminId, primerTipo)
    setLoading(false)
 
    if (result.success) {
      setMsg('✅ Grupo creado correctamente')
      setSeleccionados([])
      setModo('ver')
    } else {
      setMsg('❌ Error: ' + result.error)
    }
  }
 
  const handleCambiarEstadoGrupo = async (grupo, newStatus) => {
    setLoading(true)
    await grupoService.actualizarEstadoGrupo(grupo.id, grupo.incidenteIds || [], newStatus)
    setLoading(false)
  }
 
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {/* Barra de acciones */}
      <div className="table-header">
        <div>
          <h3>Incidentes Agrupados</h3>
          <p className="helper-text">
            {modo === 'seleccionar'
              ? `${seleccionados.length} seleccionados — elige al menos 2`
              : 'Agrupa incidentes similares para resolverlos juntos.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {modo === 'ver' ? (
            <button className="primary-button" style={{ width: 'auto', padding: '10px 18px' }}
              onClick={() => { setModo('seleccionar'); setMsg('') }}>
              + Nuevo grupo
            </button>
          ) : (
            <>
              <button className="primary-button" style={{ width: 'auto', padding: '10px 18px' }}
                onClick={handleAgrupar} disabled={loading}>
                {loading ? 'Agrupando...' : 'Agrupar seleccionados'}
              </button>
              <button className="secondary-button danger" style={{ width: 'auto', padding: '10px 18px' }}
                onClick={() => { setModo('ver'); setSeleccionados([]); setMsg('') }}>
                Cancelar
              </button>
            </>
          )}
        </div>
      </div>
 
      {msg && <p className={msg.startsWith('✅') ? 'helper-text' : 'error-text'}>{msg}</p>}
 
      {/* Modo selección */}
      {modo === 'seleccionar' && (
        <div className="table-card" style={{ padding: 18 }}>
          <p className="helper-text" style={{ marginBottom: 12 }}>
            Haz clic en los incidentes que quieres agrupar:
          </p>
          <div style={{ display: 'grid', gap: 10 }}>
            {sinGrupo.length === 0 && (
              <p className="helper-text">No hay incidentes disponibles para agrupar.</p>
            )}
            {sinGrupo.map((inc) => {
              const activo = seleccionados.includes(inc.id)
              return (
                <div key={inc.id}
                  onClick={() => toggleSeleccion(inc.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                    borderRadius: 18, cursor: 'pointer',
                    border: activo ? '2px solid #0E7A52' : '2px solid #E6E9EE',
                    background: activo ? 'rgba(14,122,82,0.06)' : '#F8FAFB',
                    transition: 'all 150ms ease',
                  }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                    border: '2px solid', borderColor: activo ? '#0E7A52' : '#CBD5E1',
                    background: activo ? '#0E7A52' : 'transparent',
                    display: 'grid', placeItems: 'center',
                  }}>
                    {activo && <span style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>✓</span>}
                  </div>
                  <div style={{ flex: 1 }}>
<strong
  style={{
    fontSize: 14,
    color: '#F8FAFC'
  }}
>
  {inc.type}
</strong>

<p
  style={{
    margin: 0,
    fontSize: 12,
    color: '#94A3B8'
  }}
></p>
                  </div>
                  <StatusBadge status={inc.status} />
                </div>
              )
            })}
          </div>
        </div>
      )}
 
      {/* Grupos existentes */}
      {grupos.length === 0 && modo === 'ver' && (
        <div className="table-card" style={{ padding: 22, textAlign: 'center' }}>
          <p className="helper-text">No hay grupos creados todavía.</p>
        </div>
      )}
 
      {grupos.map((grupo) => {
        const miembros = incidents.filter((i) => i.grupoId === grupo.id)
        return (
          <div key={grupo.id} className="table-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
<div>
  <h4
    style={{
      margin: 0,
      color: '#F8FAFC'
    }}
  >
    Grupo — {grupo.tipo}
  </h4>

  <p
    style={{
      margin: 0,
      color: '#94A3B8'
    }}
  >
    {miembros.length} incidente{miembros.length !== 1 ? 's' : ''}
  </p>
</div>
              <StatusBadge status={grupo.status || 'reportado'} />
            </div>
 
            {/* Incidentes del grupo */}
            <div style={{ display: 'grid', gap: 8, marginBottom: 14 }}>
              {miembros.map((inc) => (
                <div
  key={inc.id}
  style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',

    padding: '10px 14px',

    background: '#111827',

    border: '1px solid rgba(34,211,238,.12)',

    borderRadius: 12
  }}
>
                  <span
  style={{
    fontSize: 13,
    color: '#CBD5E1',
    fontWeight: 500
  }}
>
  {inc.ubicacionTexto || inc.location} · {inc.author}
</span>
                  <StatusBadge status={inc.status} />
                </div>
              ))}
            </div>
 
            {/* Cambiar estado del grupo completo */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn-proceso"
                style={{ width: 'auto', padding: '8px 14px', fontSize: 13 }}
                onClick={() => handleCambiarEstadoGrupo(grupo, 'en_proceso')}
                disabled={loading}>
                En proceso
              </button>
              <button className="btn-resuelto"
                style={{ width: 'auto', padding: '8px 14px', fontSize: 13 }}
                onClick={() => handleCambiarEstadoGrupo(grupo, 'resuelto')}
                disabled={loading}>
                Resuelto
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
 
export default GruposTab