/**
 * Banner de notificaciones para el admin (RF-13, RF-14)
 * Muestra alertas de incidentes demorados (más de 3 días sin resolver)
 */
const NotificacionBanner = ({ demorados, onCerrar }) => {
  if (demorados.length === 0) return null
 
  return (
    <div style={{
      background: '#FFF7EA',
      border: '1px solid #F6A800',
      borderRadius: 18,
      padding: '14px 18px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 12,
    }}>
      <div>
        <strong style={{ color: '#854D0E', fontSize: 14 }}>
          ⚠️ {demorados.length} incidente{demorados.length > 1 ? 's' : ''} con más de 3 días sin resolver
        </strong>
        <div style={{ marginTop: 6, display: 'grid', gap: 4 }}>
          {demorados.slice(0, 3).map((inc) => (
            <p key={inc.id} style={{ margin: 0, fontSize: 12, color: '#92400E' }}>
              · {inc.type} — {inc.ubicacionTexto || inc.location || 'Sin ubicación'}
            </p>
          ))}
          {demorados.length > 3 && (
            <p style={{ margin: 0, fontSize: 12, color: '#92400E' }}>
              y {demorados.length - 3} más...
            </p>
          )}
        </div>
      </div>
      <button
        onClick={onCerrar}
        style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#92400E', padding: 0 }}>
        ✕
      </button>
    </div>
  )
}
 
export default NotificacionBanner