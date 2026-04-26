import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import RegistroUsuario from "./components/RegistroUsuario";
import HomeCliente from "./components/HomeCliente";
import PanelAdministrador from "./components/PanelAdministrador";



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<RegistroUsuario />} />
        <Route path="/home-cliente" element={<HomeCliente />} />
        <Route path="/panel-admin" element={<PanelAdministrador />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;