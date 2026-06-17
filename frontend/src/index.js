import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/montserrat";
import "@fontsource/montserrat-alternates";
import "@fontsource/prata";
import "@fontsource/spectral";
import "@fontsource/oswald";
import "@fontsource/geist";
import "@fontsource/nobile";
import "@fontsource/poiret-one";
import "@fontsource/comfortaa";
import "@fontsource/inter";
import "./styles/index.css";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
