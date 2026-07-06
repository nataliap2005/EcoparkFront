import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import RegistroUsuario from "./components/RegistroUsuario";
import HomeCliente from "./components/client/HomeCliente";
import PanelAdministrador from "./components/admin/PanelAdministrador";
import ParqueaderoAdmin from "./components/admin/ParqueaderoAdmin";
import Tarifas from "./components/admin/Tarifas";
import Horarios from "./components/admin/Horarios";
import Dashboard from "./components/admin/Dashboard";
import IngresoSalida from "./components/admin/IngresoSalida";
import Reportes from "./components/admin/Reportes";
import PrivateRoute from "./routes/PrivateRoute";

// IDs de rol usados en toda la app: 1 = Cliente, 2 = Administrador, 3 = Colaborador
const ROL_CLIENTE = 1;
const ROL_ADMIN = 2;
const ROL_COLABORADOR = 3;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<RegistroUsuario />} />

        {/* Cliente */}
        <Route
          path="/home-cliente"
          element={
            <PrivateRoute allowedRoles={[ROL_CLIENTE]}>
              <HomeCliente />
            </PrivateRoute>
          }
        />

        {/* Administrador: gestiona usuarios */}
        <Route
          path="/panel-admin"
          element={
            <PrivateRoute allowedRoles={[ROL_ADMIN]}>
              <PanelAdministrador />
            </PrivateRoute>
          }
        />

        {/* Administrador y Colaborador: operación de parqueadero(s) */}
        <Route
          path="/parqueadero-admin"
          element={
            <PrivateRoute allowedRoles={[ROL_ADMIN, ROL_COLABORADOR]}>
              <ParqueaderoAdmin />
            </PrivateRoute>
          }
        />
        <Route
          path="/tarifas"
          element={
            <PrivateRoute allowedRoles={[ROL_ADMIN, ROL_COLABORADOR]}>
              <Tarifas />
            </PrivateRoute>
          }
        />
        <Route
          path="/horarios"
          element={
            <PrivateRoute allowedRoles={[ROL_ADMIN, ROL_COLABORADOR]}>
              <Horarios />
            </PrivateRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute allowedRoles={[ROL_ADMIN]}>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/ingresos-salidas"
          element={
            <PrivateRoute allowedRoles={[ROL_ADMIN, ROL_COLABORADOR]}>
              <IngresoSalida />
            </PrivateRoute>
          }
        />

        {/* Reportes consolidados: solo administrador */}
        <Route
          path="/reportes"
          element={
            <PrivateRoute allowedRoles={[ROL_ADMIN]}>
              <Reportes />
            </PrivateRoute>
          }
        />

        {/* Cualquier ruta desconocida o copiada sin sesión termina en el login */}
        <Route path="*" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
