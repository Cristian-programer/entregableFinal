# Estructura del Proyecto Refactorizado - Uniamazonia Reporta

## 📁 Organización de carpetas

```
src/
├── pages/                    # Páginas principales (vistas/pantallas)
│   ├── LoginPage.jsx         # Página de autenticación (login/registro)
│   ├── UserDashboard.jsx     # Dashboard de usuario regular
│   └── AdminDashboard.jsx    # Dashboard de administrador
│
├── components/               # Componentes reutilizables
│   ├── IncidentCard.jsx      # Tarjeta de reporte individual
│   ├── StatusBadge.jsx       # Badge de estado de reporte
│   └── AdminStatsCard.jsx    # Tarjeta de estadísticas
│
├── services/                 # Servicios y lógica de negocio
│   ├── authService.js        # Servicio de autenticación contra Firestore
│   └── reportService.js      # Servicio de gestión de reportes
│
├── hooks/                    # Custom hooks (lógica reutilizable)
│   └── useReportForm.js      # Hook para formulario de reportes
│
├── utils/                    # Utilidades y constantes
│   └── constants.js          # Constantes de tipos, estados, colores
│
├── App.jsx                   # Componente raíz refactorizado
├── App.css                   # Estilos de páginas
├── global.css                # Estilos globales y tokens de diseño
└── main.jsx                  # Punto de entrada React
```

## 🔄 Flujo de datos

### Autenticación (LoginPage.jsx)
1. Usuario ingresa correo y contraseña
2. `authService.login()` valida contra colecciones Firestore
3. Si es correcto, obtiene rol (user/admin) y userData
4. Se llama `onLoginSuccess()` en App.jsx con userData

### Reportes
1. Usuario crea reporte en `UserDashboard.jsx`
2. `useReportForm` hook maneja el estado del formulario
3. `reportService.createReport()` guarda en Firestore `reportes`
4. `reportService.onReportsChanged()` mantiene sincronizados todos los reportes en tiempo real

### Admin
1. Admin ve `AdminDashboard.jsx` en lugar de `UserDashboard`
2. `reportService.calculateMetrics()` calcula estadísticas
3. Admin puede cambiar estados con `reportService.updateReportStatus()`

## 📊 Servicios principales

### authService.js
```javascript
authService.login(email, password)          // Valida contra Firestore
authService.register(email, password)       // Crea nuevo usuario
authService.findUser(email)                 // Busca en colección Usuarios
authService.findAdmin(email)                // Busca en colección Admin
```

### reportService.js
```javascript
reportService.onReportsChanged(callback)    // Suscribe a cambios en tiempo real
reportService.createReport(data)            // Crea nuevo reporte
reportService.updateReportStatus(id, status) // Actualiza estado
reportService.calculateMetrics(reports)     // Calcula estadísticas
```

### useReportForm.js
```javascript
useReportForm()                             // Hook que retorna {form, error, updateField, handlePhotoUpload, ...}
```

## 🗃️ Colecciones Firestore

### Usuarios
```
{
  correo: "usuario@uniamazonia.edu.co",
  contraseña: "****",  // En producción usar hash
  role: "usuario",
  createdAt: timestamp
}
```

### Admin
```
{
  correo: "admin@uniamazonia.edu.co",
  contraseña: "****",  // En producción usar hash
  role: "admin",
  createdAt: timestamp
}
```

### reportes
```
{
  type: "Baños|Electricidad|Infraestructura|Seguridad",
  description: "...",
  photoData: "data:image/...",
  location: "Edificio A, Aula 101",
  gpsCoords: { lat: 0.5, lng: -76.5 },
  status: "reportado|en_proceso|resuelto",
  author: "usuario@uniamazonia.edu.co",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## ✅ Ventajas de esta estructura

1. **Separación de responsabilidades**: Cada carpeta tiene un propósito claro
2. **Reutilización**: Componentes y servicios pueden usarse en múltiples páginas
3. **Mantenibilidad**: Cambios en lógica no afectan componentes visuales
4. **Testing**: Servicios y hooks pueden probarse aisladamente
5. **Escalabilidad**: Fácil agregar nuevas páginas, componentes o servicios
6. **Código limpio**: App.jsx es simple y solo orquesta

## 🚀 Próximos pasos

1. Ejecutar `npm run build` para verificar que todo compila
2. Ejecutar `npm run dev` para probar en navegador
3. Probar flujos:
   - Registro de usuario
   - Login con validación Firestore
   - Crear reporte
   - Ver reportes filtrados
   - Panel admin con estadísticas
