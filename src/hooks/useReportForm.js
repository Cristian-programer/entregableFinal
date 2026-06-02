import { useState, useEffect } from 'react'

/**
 * Custom hook para gestionar el formulario de nuevo reporte
 */
export const useReportForm = () => {
  const [form, setForm] = useState({
    type: 'Baños',
    description: '',
    photoData: '',
    useGps: true,
    location: '',
    gpsCoords: null,
  })

  const [error, setError] = useState('')

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }))
    setError('')
  }

  const handlePhotoUpload = (file) => {
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      updateField('photoData', reader.result)
    }
    reader.readAsDataURL(file)
  }

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocalización no disponible en tu navegador')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
        updateField('gpsCoords', coords)
        updateField('location', `GPS: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`)
      },
      () => {
        setError('No se pudo obtener la ubicación GPS. Ingresa manualmente.')
      }
    )
  }

  const validate = () => {
    if (!form.description.trim()) {
      setError('La descripción detallada es obligatoria')
      return false
    }
    if (!form.photoData) {
      setError('Adjunta una fotografía del incidente')
      return false
    }
    return true
  }

  const reset = () => {
    setForm({
      type: 'Baños',
      description: '',
      photoData: '',
      useGps: true,
      location: '',
      gpsCoords: null,
    })
    setError('')
  }

  useEffect(() => {
    if (form.useGps) {
      requestLocation()
    }
  }, [form.useGps])

  return {
    form,
    error,
    setError,
    updateField,
    handlePhotoUpload,
    requestLocation,
    validate,
    reset,
  }
}

export default useReportForm
