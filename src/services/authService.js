import { auth, db } from '../../FireBase/FireBase'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore'

/**
 * Servicio de autenticación usando Firebase Auth + Firestore
 * Firebase Auth maneja la sesión y contraseñas de forma segura.
 * Firestore solo guarda los datos del perfil y el rol.
 */
export const authService = {
  /**
   * Busca el perfil del usuario en Firestore por email.
   * Solo se llama DESPUÉS de autenticarse con Firebase Auth.
   */
  async findUser(email) {
    try {
      const q = query(collection(db, 'Usuarios'), where('email', '==', email.trim()))
      const snapshot = await getDocs(q)
      return !snapshot.empty ? { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } : null
    } catch (error) {
      console.error('Error buscando usuario:', error)
      throw error
    }
  },

  /**
   * Busca el perfil del admin en Firestore por email.
   * Solo se llama DESPUÉS de autenticarse con Firebase Auth.
   */
  async findAdmin(email) {
    try {
      const q = query(collection(db, 'Admin'), where('email', '==', email.trim()))
      const snapshot = await getDocs(q)
      return !snapshot.empty ? { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } : null
    } catch (error) {
      console.error('Error buscando admin:', error)
      throw error
    }
  },

  /**
   * Login: primero autentica con Firebase Auth, luego busca el rol en Firestore.
   */
  async login(email, password) {
    try {
      // 1. Autenticar con Firebase Auth (esto establece la sesión)
      await signInWithEmailAndPassword(auth, email.trim(), password)

      // 2. Ya autenticado → buscar rol en Firestore
      const admin = await this.findAdmin(email)
      if (admin) {
        return { success: true, role: 'admin', email, adminData: admin }
      }

      const user = await this.findUser(email)
      if (user) {
        return { success: true, role: 'user', email, userData: user }
      }

      // Autenticado en Firebase Auth pero sin perfil en Firestore → tratar como usuario
      return { success: true, role: 'user', email, userData: { email } }

    } catch (error) {
      // Traducir errores de Firebase Auth a mensajes en español
      const mensajes = {
        'auth/user-not-found': 'No existe una cuenta con ese correo',
        'auth/wrong-password': 'Contraseña incorrecta',
        'auth/invalid-email': 'El correo no es válido',
        'auth/invalid-credential': 'Correo o contraseña incorrectos',
        'auth/too-many-requests': 'Demasiados intentos. Espera un momento',
      }
      const msg = mensajes[error.code] || 'Error al iniciar sesión: ' + error.message
      return { success: false, error: msg }
    }
  },

  /**
   * Registro: crea el usuario en Firebase Auth y guarda su perfil en Firestore.
   */
  async register(email, password) {
    try {
      // 1. Crear cuenta en Firebase Auth
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)

      // 2. Guardar perfil en Firestore (sin contraseña, Firebase Auth la maneja)
      await addDoc(collection(db, 'Usuarios'), {
        email: email.trim(),
        uid: credential.user.uid,
        role: 'usuario',
        nombre: '',
        programa: '',
        fechaRegistro: serverTimestamp(),
      })

      return { success: true, message: 'Registro exitoso. Por favor inicia sesión' }

    } catch (error) {
      const mensajes = {
        'auth/email-already-in-use': 'El correo ya está registrado',
        'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres',
        'auth/invalid-email': 'El correo no es válido',
      }
      const msg = mensajes[error.code] || 'Error al registrar: ' + error.message
      return { success: false, error: msg }
    }
  },

  /**
   * Cerrar sesión
   */
  async logout() {
    try {
      await signOut(auth)
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },
}

export default authService