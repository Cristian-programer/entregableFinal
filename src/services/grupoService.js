import { db } from '../../FireBase/FireBase'
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  query,
  onSnapshot,
  orderBy,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore'
 
/**
 * Servicio para gestionar grupos de incidentes (RF-10)
 */
export const grupoService = {
  /**
   * Escuchar cambios en tiempo real de todos los grupos
   */
  onGruposChanged(callback) {
    const q = query(collection(db, 'grupos'), orderBy('fechaCreacion', 'desc'))
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  },
 
  /**
   * Crear un grupo con los incidentes seleccionados y actualizar grupoId en cada incidente
   */
  async crearGrupo(incidenteIds, adminId, tipo) {
    try {
      const grupoRef = await addDoc(collection(db, 'grupos'), {
        adminId,
        tipo,
        estado: 'Reportado',
        status: 'reportado',
        descripcionGrupo: `Grupo de incidentes tipo ${tipo}`,
        incidenteIds,
        fechaCreacion: serverTimestamp(),
        fechaActualizacion: serverTimestamp(),
      })
 
      // Vincular cada incidente al grupo
      await Promise.all(
        incidenteIds.map((id) =>
          updateDoc(doc(db, 'reportes', id), {
            grupoId: grupoRef.id,
            updatedAt: serverTimestamp(),
          })
        )
      )
 
      return { success: true, grupoId: grupoRef.id }
    } catch (error) {
      console.error('Error creando grupo:', error)
      return { success: false, error: error.message }
    }
  },
 
  /**
   * Actualizar el estado de un grupo → se refleja en TODOS sus incidentes (RF-10)
   */
  async actualizarEstadoGrupo(grupoId, incidenteIds, newStatus) {
    const estadoLabel = { reportado: 'Reportado', en_proceso: 'En proceso', resuelto: 'Resuelto' }
    try {
      await updateDoc(doc(db, 'grupos', grupoId), {
        status: newStatus,
        estado: estadoLabel[newStatus] || newStatus,
        fechaActualizacion: serverTimestamp(),
      })
 
      // Propagar a todos los incidentes del grupo
      await Promise.all(
        incidenteIds.map((id) =>
          updateDoc(doc(db, 'reportes', id), {
            status: newStatus,
            estado: estadoLabel[newStatus] || newStatus,
            updatedAt: serverTimestamp(),
          })
        )
      )
 
      return { success: true }
    } catch (error) {
      console.error('Error actualizando grupo:', error)
      return { success: false, error: error.message }
    }
  },
 
  /**
   * Desagrupar: quitar el grupoId de todos los incidentes del grupo
   */
  async desagrupar(grupoId, incidenteIds) {
    try {
      await Promise.all(
        incidenteIds.map((id) =>
          updateDoc(doc(db, 'reportes', id), { grupoId: null, updatedAt: serverTimestamp() })
        )
      )
      await updateDoc(doc(db, 'grupos', grupoId), {
        incidenteIds: [],
        fechaActualizacion: serverTimestamp(),
      })
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },
}
 
export default grupoService