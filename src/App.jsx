import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import RegistroUsuario from "./components/RegistroUsuario";
import HomeCliente from "./components/client/HomeCliente";
import PanelAdministrador from "./components/admin/PanelAdministrador";
import ParqueaderoAdmin from "./components/admin/ParqueaderoAdmin";
import Tarifas from "./components/admin/Tarifas";
import Horarios from "./components/admin/Horarios";
import Dashboard from "./components/admin/Dashboard";



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<RegistroUsuario />} />
        <Route path="/home-cliente" element={<HomeCliente />} />
        <Route path="/panel-admin" element={<PanelAdministrador />} />
        <Route path="/parqueadero-admin" element={<ParqueaderoAdmin />} />
        <Route path="/tarifas" element={<Tarifas />} />
        <Route path="/horarios" element={<Horarios />} />
        <Route path="/dashboard" element={<Dashboard />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;