import { db, storage } from '../../FireBase/FireBase'
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore'
import { ref, uploadString, getDownloadURL } from 'firebase/storage'

/**
 * Servicio para gestionar reportes en Firestore y Storage
 */
export const reportService = {
  /**
   * Suscribirse a cambios en tiempo real de todos los reportes
   */
  onReportsChanged(callback) {
    try {
      const q = query(collection(db, 'reportes'), orderBy('createdAt', 'desc'))
      return onSnapshot(q, (snapshot) => {
        const reports = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        callback(reports)
      })
    } catch (error) {
      console.error('Error suscribiendo a reportes:', error)
      return () => {}
    }
  },

  /**
   * Sube la foto en base64 a Firebase Storage y retorna la URL pública.
   * Si no hay foto, retorna null.
   */
  async uploadPhoto(base64Data, reportId) {
    if (!base64Data) return null
    try {
      const photoRef = ref(storage, `reportes/${reportId}_${Date.now()}.jpg`)
      await uploadString(photoRef, base64Data, 'data_url')
      return await getDownloadURL(photoRef)
    } catch (error) {
      console.error('Error subiendo foto:', error)
      return base64Data // fallback: guarda base64 si Storage falla
    }
  },

  /**
   * Crear un nuevo reporte subiendo la foto a Storage
   */
  async createReport(reportData) {
    try {
      // Primero creamos el doc para obtener un ID
      const docRef = await addDoc(collection(db, 'reportes'), {
        type: reportData.type,
        description: reportData.description,
        imagenURL: null,
        ubicacionTexto: reportData.location || 'Ubicación no especificada',
        latitud: reportData.gpsCoords?.lat || null,
        longitud: reportData.gpsCoords?.lng || null,
        status: 'reportado',
        estado: 'Reportado',
        author: reportData.author,
        usuarioId: reportData.usuarioId || reportData.author,
        grupoId: null,
        adminId: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      // Subir foto con el ID del documento
      if (reportData.photoData) {
        const url = await this.uploadPhoto(reportData.photoData, docRef.id)
        await updateDoc(docRef, { imagenURL: url })
      }

      return { success: true, id: docRef.id, message: 'Reporte enviado correctamente' }
    } catch (error) {
      console.error('Error creando reporte:', error)
      return { success: false, error: 'No se pudo enviar el reporte: ' + error.message }
    }
  },

  /**
   * Actualizar estado de un reporte individual
   */
  async updateReportStatus(reportId, newStatus) {
    const estadoLabel = { reportado: 'Reportado', en_proceso: 'En proceso', resuelto: 'Resuelto' }
    try {
      await updateDoc(doc(db, 'reportes', reportId), {
        status: newStatus,
        estado: estadoLabel[newStatus] || newStatus,
        updatedAt: serverTimestamp(),
      })
      return { success: true }
    } catch (error) {
      console.error('Error actualizando reporte:', error)
      return { success: false, error: error.message }
    }
  },

  /**
   * Calcular métricas de reportes para el dashboard
   */
  calculateMetrics(reports) {
    const INCIDENT_TYPES = ['Baños', 'Electricidad', 'Infraestructura', 'Seguridad']
    const totals = { reportado: 0, en_proceso: 0, resuelto: 0 }
    const byType = INCIDENT_TYPES.reduce((acc, t) => ({ ...acc, [t]: 0 }), {})

    reports.forEach((r) => {
      if (totals[r.status] !== undefined) totals[r.status]++
      if (byType[r.type] !== undefined) byType[r.type]++
    })

    return { total: reports.length, totals, byType }
  },

  /**
   * Detectar incidentes demorados (más de 3 días sin resolverse)
   */
  getDelayedIncidents(reports) {
    const now = new Date()
    return reports.filter((r) => {
      if (r.status === 'resuelto') return false
      const created = r.createdAt?.toDate ? r.createdAt.toDate() : new Date(r.createdAt)
      const days = (now - created) / (1000 * 60 * 60 * 24)
      return days > 3
    })
  },
}

export default reportService