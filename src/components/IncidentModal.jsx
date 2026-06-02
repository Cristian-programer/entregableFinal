import StatusBadge from './StatusBadge'

const IncidentModal = ({ incident, onClose }) => {
  if (!incident) return null

  const createdAt = incident.createdAt?.toDate
    ? incident.createdAt.toDate()
    : incident.createdAt
      ? new Date(incident.createdAt)
      : null

  const fecha = createdAt
    ? new Date(createdAt).toLocaleString('es-CO', {
        dateStyle: 'full',
        timeStyle: 'short',
      })
    : 'Fecha desconocida'

  const fotoSrc =
    incident.imagenURL ||
    incident.photoData

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="incident-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
        >
          ✕
        </button>

        <h2>{incident.type}</h2>

        <StatusBadge status={incident.status} />

        {fotoSrc && (
          <img
            src={fotoSrc}
            alt={incident.type}
            className="modal-image"
          />
        )}

        <div className="modal-info">
          <p>
            <strong>Usuario:</strong>{' '}
            {incident.author}
          </p>

          <p>
            <strong>Ubicación:</strong>{' '}
            {incident.ubicacionTexto ||
              incident.location ||
              'No especificada'}
          </p>

          <p>
            <strong>Fecha:</strong> {fecha}
          </p>

          <p>
            <strong>Descripción:</strong>
          </p>

          <p>{incident.description}</p>
        </div>
      </div>
    </div>
  )
}

export default IncidentModal