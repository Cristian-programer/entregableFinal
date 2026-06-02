import StatusBadge from './StatusBadge.jsx'
 
/**
 * Card de incidente para la vista de usuario (RF-08)
 * Muestra foto desde Firebase Storage, estado, descripción y fecha
 */
const IncidentCard = ({
  incident,
  onStatusChange,
  isAdmin,
  onOpen,
}) => {
  const createdAt = incident.createdAt?.toDate
    ? incident.createdAt.toDate()
    : incident.createdAt ? new Date(incident.createdAt) : null
 
  const dateLabel = createdAt
    ? new Date(createdAt).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })
    : 'Fecha desconocida'
 
  // Soporta tanto imagenURL (Storage) como photoData (base64 legacy)
  const fotoSrc = incident.imagenURL || incident.photoData ||
    'https://images.unsplash.com/photo-1526256262350-7da7584cf5eb?auto=format&fit=crop&w=320&q=60'
 
  return (
   <article
  className="incident-card"
  onClick={() => onOpen?.(incident)}
  style={{ cursor: 'pointer' }}
>
      <div>
        <img src={fotoSrc} alt={incident.type} />
      </div>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <h3>{incident.type}</h3>
          <StatusBadge status={incident.status} />
        </div>
        <p>{incident.description || 'Sin descripción adicional'}</p>
        <small>
          {incident.ubicacionTexto || incident.location || 'Sin ubicación'} · {dateLabel}
        </small>
        {isAdmin && (
          <div className="incident-actions">
            <button className="secondary-button" onClick={() => onStatusChange(incident.id, 'en_proceso')}>
              En proceso
            </button>
            <button className="secondary-button" onClick={() => onStatusChange(incident.id, 'resuelto')}>
              Resuelto
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
 
export default IncidentCard