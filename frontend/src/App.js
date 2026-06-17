import { Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Applications from "./views/Applications";
import Admin from "./views/Admin";
import Login from "./views/Login";
import Register from "./views/Register";
import CreateApplication from "./views/CreateApplication";

function App() {
  const location = useLocation();

  return (
    <HelmetProvider>
      <Routes location={location} key={location.pathname}>
        <Route key={"applications"} path="/" element={<Applications />} />
        <Route key={"admin"} path="/admin" element={<Admin />} />
        <Route key={"login"} path="/login" element={<Login />} />
        <Route key={"register"} path="/register" element={<Register />} />
        <Route
          key={"createApp"}
          path="/createApp"
          element={<CreateApplication />}
        />
      </Routes>
    </HelmetProvider>
  );
}

export default App;
