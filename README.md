# EcoPark — Frontend

> Plataforma web para la gestión inteligente de parqueaderos. Permite a clientes buscar parqueaderos, gestionar reservas y vehículos; y a administradores controlar usuarios, tarifas, horarios y parqueaderos desde un panel centralizado.

---

## Tabla de contenidos

- [Tecnologías](#-tecnologías)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Rutas de la aplicación](#-rutas-de-la-aplicación)
- [Módulo Admin](#-módulo-admin)
- [Módulo Cliente](#-módulo-cliente)
- [Servicios API](#-servicios-api)
- [Estilos](#-estilos)
- [Instalación y ejecución](#-instalación-y-ejecución)
- [Variables de entorno](#-variables-de-entorno)
- [Credenciales de prueba](#-credenciales-de-prueba)

---

## Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| React | 19.x | Framework principal de UI |
| React Router DOM | 7.x | Enrutamiento SPA |
| Vite | 8.x | Bundler y servidor de desarrollo |
| CSS puro | — | Estilos por módulo con prefijos de clase |

No se utilizan librerías de componentes externas (Material UI, Tailwind, etc.). Todo el diseño es propio con variables CSS y clases con prefijo por módulo para evitar conflictos.

---

## Estructura del proyecto

```
ecopark-front/
├── public/
│   └── favicon.svg
├── src/
│   ├── App.jsx                          # Enrutador principal
│   ├── main.jsx                         # Punto de entrada
│   ├── assets/
│   │   ├── hero.png
│   │   └── parking_bg.jpg
│   ├── components/
│   │   ├── Login.jsx                    # Inicio de sesión
│   │   ├── RegistroUsuario.jsx          # Registro de nuevos usuarios
│   │   ├── admin/
│   │   │   ├── sidebarAdmin.jsx         # Sidebar reutilizable del panel admin
│   │   │   ├── Dashboard.jsx            # Dashboard con KPIs y gráficas
│   │   │   ├── PanelAdministrador.jsx   # Gestión de usuarios
│   │   │   ├── ParqueaderoAdmin.jsx     # Gestión de parqueaderos
│   │   │   ├── Tarifas.jsx              # Gestión de tarifas
│   │   │   └── Horarios.jsx             # Gestión de horarios
│   │   └── client/
│   │       ├── HomeCliente.jsx          # Shell del panel cliente con sidebar y vistas
│   │       ├── BuscadorParqueadero.jsx  # Búsqueda y detalle de parqueaderos
│   │       ├── MisReservas.jsx          # Historial y gestión de reservas
│   │       └── MisVehiculos.jsx         # Gestión de vehículos del cliente
│   ├── services/
│   │   ├── api.js                       # Cliente HTTP base con manejo de errores
│   │   ├── usuarioService.js
│   │   ├── parqueaderoService.js
│   │   ├── parqueaderoClienteService.js
│   │   ├── tarifaService.js
│   │   ├── horariosService.js
│   │   ├── reservaService.js
│   │   └── vehiculoService.js
│   └── styles/
│       ├── login.css
│       ├── registroUsuario.css
│       ├── sidebarAdmin.css
│       ├── dashboard.css
│       ├── panelAdmin.css
│       ├── parqueaderoAdmin.css
│       ├── tarifas.css
│       ├── horarios.css
│       └── homeCliente.css
├── index.html
├── package.json
├── vite.config.js
└── eslint.config.js
```

---

## Rutas de la aplicación

| Ruta | Componente | Acceso |
|---|---|---|
| `/` | `Login` | Público |
| `/registro` | `RegistroUsuario` | Público |
| `/home-cliente` | `HomeCliente` | Rol: Cliente (idRol = 1) |
| `/dashboard` | `Dashboard` | Rol: Admin / Colaborador (idRol = 2 o 3) |
| `/panel-admin` | `PanelAdministrador` | Rol: Admin / Colaborador |
| `/parqueadero-admin` | `ParqueaderoAdmin` | Rol: Admin / Colaborador |
| `/tarifas` | `Tarifas` | Rol: Admin / Colaborador |
| `/horarios` | `Horarios` | Rol: Admin / Colaborador |

### Lógica de redirección tras login

```js
// En Login.jsx
if (usuario.rol.idRol === 1)        navigate("/home-cliente");
if (usuario.rol.idRol === 2 || 3)   navigate("/panel-admin");
```

La sesión se persiste en `localStorage` bajo la clave `"usuario"` como objeto JSON completo devuelto por el backend.

---

## Autenticación

No existe un endpoint de login dedicado. La autenticación se realiza en el frontend comparando el correo y contraseña ingresados con los datos obtenidos de `GET /usuarios`:

```js
const usuarioEncontrado = usuarios.find(
  (u) => u.email === email && u.contrasena === contrasena
);
```

>  Este enfoque es funcional para desarrollo. En producción se recomienda implementar un endpoint de login con JWT en el backend.

### Recuperación de contraseña

No hay flujo automático de recuperación. Al hacer clic en "¿Olvidaste tu contraseña?" se muestra un aviso indicando al usuario que contacte al administrador en `admin@ecopark.com`.

Los administradores pueden **regenerar la contraseña** de cualquier usuario desde el Panel de Administrador. La contraseña por defecto al regenerar es `Contrasena@123`.

---

## Módulo Admin

Accesible para usuarios con `idRol = 2` (Administrador) o `idRol = 3` (Colaborador).

### `sidebarAdmin.jsx`

Componente reutilizable incluido en todas las páginas del módulo admin. Gestiona:

- Logo y navegación con detección automática de ruta activa (`useLocation`)
- Nombre del usuario logueado leído desde `localStorage`
- Rol del usuario (`Administrador` / `Colaborador`)
- Botón de cierre de sesión (limpia `localStorage` y redirige a `/`)

```jsx
// Uso en cualquier página admin
import SidebarAdmin from "./sidebarAdmin";
<SidebarAdmin />
```

---

### `Dashboard.jsx`

Panel de control con datos agregados de todo el sistema. Carga en paralelo los 4 servicios con `Promise.allSettled` (si un servicio falla, el resto sigue mostrando datos).

**KPIs mostrados:**
- Total de parqueaderos
- Total de usuarios registrados
- Capacidad total (carros + motos)
- Ingreso estimado por hora (capacidad × tarifa promedio)
- Tarifas configuradas
- Horarios activos

**Gráficas:**
- Capacidad por parqueadero (barra de progreso bicolor carros/motos)
- Distribución de usuarios por rol (donut SVG)
- Heatmap de cobertura horaria (parqueadero × día de la semana)
- Barras de horarios por día
- Donut de tipos de parqueadero

**Tabla resumen:** Lista todos los parqueaderos con tipo, capacidad, número de tarifas/horarios, tarifa promedio y días cubiertos (visualizados como píldoras).

---

### `PanelAdministrador.jsx`

CRUD completo de usuarios.

| Acción | Descripción |
|---|---|
| Listar | Tabla paginada (10 por página) con búsqueda y filtro por rol |
| Editar | Modal con todos los campos del usuario + selector de rol |
| Eliminar | Modal de confirmación. Protección: no se puede eliminar el único administrador existente |
| Regenerar contraseña | Disponible en tabla y en modal. Establece `Contrasena@123` vía `PUT /usuarios/:id` |

**Estadísticas rápidas:** 4 tarjetas con total de usuarios, clientes, administradores y colaboradores.

---

### `ParqueaderoAdmin.jsx`

CRUD completo de parqueaderos con vistas de tabla y mapa (Leaflet/OpenStreetMap).

**Campos del formulario:**
- Nombre, dirección
- Tipo: `mixto` / `cubierto` / `descubierto`
- Capacidad de carros y motos
- Coordenadas GPS (latitud y longitud)

**Vista mapa:** Muestra todos los parqueaderos como marcadores con popup de información básica.

---

### `Tarifas.jsx`

Gestión de tarifas por parqueadero y tipo de vehículo.

**Campos:**
- Parqueadero (select con parqueaderos existentes)
- Tipo de vehículo: `carro` / `moto`
- Valor por hora (COP)
- Tarifa dinámica: toggle on/off

**Validación:** Formato de moneda colombiana (`Intl.NumberFormat` con `es-CO` y `COP`).

**Gráficas:**
- Distribución por categoría (carros, motos, dinámicas, fijas)
- Número de tarifas por parqueadero

---

### `Horarios.jsx`

Gestión de horarios de atención por parqueadero y día de la semana.

**Validaciones:**
- No se permite crear el mismo parqueadero + día dos veces
- La hora de cierre debe ser posterior a la apertura
- Al crear: los días ya usados por ese parqueadero aparecen bloqueados con ✓

**Gráficas:**
- Barras de horas de operación por día (Lun–Dom)
- Timeline horizontal mostrando franjas horarias de todos los horarios

---

## Módulo Cliente

Accesible para usuarios con `idRol = 1`. El componente `HomeCliente.jsx` actúa como shell con sidebar colapsable y renderiza las vistas internamente con estado `seccion`.

### Secciones

#### Inicio
Saludo dinámico según hora del día. Accesos rápidos a las 4 secciones principales.

#### `BuscadorParqueadero.jsx`
- Lista todos los parqueaderos con búsqueda por nombre/dirección
- Filtro por tipo: todos / mixto / cubierto / descubierto
- Al hacer clic en una tarjeta se abre un modal con:
  - Tarifas por hora (carro/moto, indicador de dinámica)
  - Horarios por día con resaltado del día actual

#### `MisReservas.jsx`
- Lista las reservas del usuario autenticado filtradas por `idUsuario`
- Filtros por estado: todas / pendiente / activa / completada / cancelada
- KPIs: total, activas, pendientes, completadas
- Acción "Ver detalle" → modal con información completa
- Acción "Cancelar" (solo para reservas pendientes o activas) con confirmación

#### `MisVehiculos.jsx`
- CRUD completo de vehículos del usuario
- Validación de placa duplicada antes de crear
- Selector visual de tipo: carro (azul) / moto (naranja)
- La placa se guarda siempre en mayúsculas

#### Mi perfil (en `HomeCliente.jsx`)
Dividido en dos tarjetas:

**Información personal:**
- Nombre, correo, celular, método de pago (select), discapacidad
- Llama a `PUT /usuarios/:id` al guardar y actualiza `localStorage`

**Cambio de contraseña:**
- Valida que la contraseña actual sea correcta
- Valida longitud mínima de 6 caracteres
- Valida que las contraseñas nuevas coincidan (indicador en tiempo real)
- Botones de ojo para mostrar/ocultar en los 3 campos

---

## Servicios API

Todos los servicios apuntan a `http://localhost:8090` por defecto.

### `api.js` — cliente base

```js
// Envuelve fetch con manejo de errores, parseo automático JSON/texto y fallbacks
apiRequest(endpoint, options, fallback)

// Normaliza respuestas paginadas o con wrappers (content, data, items...)
toArray(data)
```

### Endpoints utilizados

| Servicio | Endpoint base | Operaciones |
|---|---|---|
| `usuarioService` | `/usuarios` | GET, GET/:id, POST, PUT/:id, DELETE/:id |
| `parqueaderoService` | `/parqueaderos` | GET, GET/:id, POST, PUT/:id, DELETE/:id |
| `tarifaService` | `/tarifas` | GET, POST, PUT/:id, DELETE/:id |
| `horariosService` | `/horarios` | GET, GET/:id, POST, PUT/:id, DELETE/:id |
| `vehiculoService` | `/vehiculos` | GET, GET/:id, POST, PUT/:id, DELETE/:id |
| `reservaService` | `/reservas` | GET, GET/:id, POST, PUT/:id, DELETE/:id |
| `parqueaderoClienteService` | `/parqueaderos`, `/tarifas`, `/horarios` | Solo GET (lectura) |

### Estructura de objetos principales

**Usuario**
```json
{
  "idUsuario": 1,
  "nombre": "Fatima",
  "email": "fatima@gmail.com",
  "contrasena": "123456",
  "celular": "3185880306",
  "discapacidad": false,
  "metodoPago": "Tarjeta",
  "rol": { "idRol": 1, "nombre": "cliente" }
}
```

**Parqueadero**
```json
{
  "idParqueadero": 1,
  "nombre": "EcoPark Centro",
  "direccion": "Calle 10 # 20-30",
  "gpsLat": 3.4516,
  "gpsLng": -76.532,
  "tipo": "mixto",
  "capacidadCarros": 60,
  "capacidadMotos": 30
}
```

**Tarifa**
```json
{
  "idTarifa": 1,
  "parqueadero": { "idParqueadero": 1 },
  "tipoVehiculo": "carro",
  "valorHora": 5000,
  "dinamico": false
}
```

**Horario**
```json
{
  "idHorario": 1,
  "parqueadero": { "idParqueadero": 1 },
  "diaSemana": "lunes",
  "horaApertura": "08:00:00",
  "horaCierre": "20:00:00"
}
```

**Vehículo**
```json
{
  "idVehiculo": 1,
  "placa": "ABC123",
  "tipo": "carro",
  "usuario": { "idUsuario": 2 }
}
```

**Reserva**
```json
{
  "idReserva": 1,
  "usuario": { "idUsuario": 2 },
  "parqueadero": { "idParqueadero": 1 },
  "fecha": "2025-06-01",
  "horaInicio": "09:00:00",
  "horaFin": "12:00:00",
  "estado": "pendiente"
}
```

---

## Estilos

El proyecto usa CSS puro con una convención de **prefijos de clase por módulo** para evitar colisiones globales:

| Prefijo | Módulo |
|---|---|
| `lp-` | Login |
| `rp-` | Registro |
| `sb-` | Sidebar admin |
| `db-` | Dashboard |
| `pa-` | Panel administrador |
| `pk-` | Parqueaderos admin |
| `tf-` | Tarifas |
| `hr-` | Horarios |
| `hc-` | Home cliente |
| `mv-` | Mis vehículos |
| `mr-` | Mis reservas |
| `bp-` | Buscador parqueaderos |

**Paleta de colores principal:**

```css
--verde-oscuro:   #1b5e20   /* sidebar */
--verde-medio:    #2e7d32   /* acciones principales */
--verde-claro:    #e8f5e9   /* fondos de badges */
--fondo-app:      #f7f9f4   /* fondo general */
--borde:          #edf3ed   /* bordes de tarjetas */
--texto-principal:#1b3a1e
--texto-secundario:#7a8f7b
```

**Tipografías:**
- `Playfair Display` (600) — títulos y nombres de páginas
- `DM Sans` (300–600) — texto de interfaz general

Ambas se cargan desde Google Fonts en cada CSS de módulo.

---

## Instalación y ejecución

### Prerrequisitos

- Node.js 18 o superior
- npm 9 o superior
- Backend EcoPark corriendo en `http://localhost:8090`

### Pasos

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd ecopark-front

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

### Scripts disponibles

```bash
npm run dev       # Servidor de desarrollo con HMR
npm run build     # Build de producción (dist/)
npm run preview   # Preview del build de producción
npm run lint      # Análisis de código con ESLint
```

---

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto para sobrescribir la URL del backend:

```env
VITE_API_URL=http://localhost:8090
```

Si no se define, el valor por defecto es `http://localhost:8090`. Esta variable solo aplica a los servicios que usan `api.js` (`vehiculoService`, `reservaService`, `parqueaderoClienteService`). Los demás servicios tienen la URL hardcodeada y deben ajustarse manualmente si cambia el puerto.

---

## Credenciales de prueba

Para probar la aplicación, registra usuarios desde `/registro` o crea registros directamente en el backend. Los roles se asignan desde el Panel de Administrador.

| Rol | `idRol` | Panel de acceso |
|---|---|---|
| Cliente | 1 | `/home-cliente` |
| Administrador | 2 | `/panel-admin` y todas las rutas admin |
| Colaborador | 3 | `/panel-admin` y todas las rutas admin |

> La contraseña por defecto al regenerar desde el panel es `Contrasena@123`.

---

## Notas de desarrollo

- **Sin guardias de ruta:** La protección por rol se aplica solo al redirigir tras el login. Si un usuario escribe manualmente una URL `/panel-admin`, accederá sin verificación. Para producción se recomienda implementar `PrivateRoute` con verificación del rol en `localStorage`.

- **Contraseñas en texto plano:** El backend almacena y compara contraseñas sin hash. Esto debe corregirse antes de cualquier despliegue real.

- **Filtrado en cliente:** Los servicios de vehículos y reservas traen todos los registros y filtran por `idUsuario` en el frontend. Si el volumen de datos crece, se recomienda implementar filtros en el backend (`GET /vehiculos?idUsuario=X`).

---

*EcoPark — Gestión inteligente de parqueaderos*