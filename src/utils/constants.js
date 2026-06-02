/**
 * Constantes de la aplicación
 */

export const INCIDENT_TYPES = ['Baños', 'Electricidad', 'Infraestructura', 'Seguridad']

export const STATUS_OPTIONS = [
  { key: 'reportado', label: 'Reportados' },
  { key: 'en_proceso', label: 'En proceso' },
  { key: 'resuelto', label: 'Resueltos' },
]

export const STATUS_LABELS = {
  reportado: 'Reportado',
  en_proceso: 'En proceso',
  resuelto: 'Resuelto',
}

export const STATUS_COLORS = {
  reportado: '#E53935',
  en_proceso: '#F6A800',
  resuelto: '#3BB273',
}

export const COLORS = {
  primary: '#0E7A52',
  primaryDark: '#082142',
  success: '#3BB273',
  warning: '#F6A800',
  danger: '#E53935',
  border: '#E6E9EE',
  bg: '#F8F9FA',
}

export const INCIDENT_TYPE_ICONS = {
  'Baños': '🚻',
  'Electricidad': '⚡',
  'Infraestructura': '🏗️',
  'Seguridad': '🔒',
}
