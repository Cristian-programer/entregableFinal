import React from 'react'

const statusMap = {
  reportado: {
    label: 'Reportado',
    className: 'status-reportado',
  },
  en_proceso: {
    label: 'En proceso',
    className: 'status-en_proceso',
  },
  resuelto: {
    label: 'Resuelto',
    className: 'status-resuelto',
  },
}

const StatusBadge = ({ status }) => {
  const current = statusMap[status] || statusMap.reportado
  return <span className={`status-badge ${current.className}`}>{current.label}</span>
}

export default StatusBadge
