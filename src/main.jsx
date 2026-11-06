import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { StudentsProvider } from "./context/StudentsContext.jsx";
import "./styles/index.css";
import "./index.css";

document.documentElement.lang = "ar";
document.documentElement.dir = "rtl";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <StudentsProvider>
        <App />
      </StudentsProvider>
    </BrowserRouter>
  </React.StrictMode>
);
