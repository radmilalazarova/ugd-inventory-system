// src/main.jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "./styles/theme.css";
//import "./styles/buttons.css";
import "./styles/forms.css";
//import "./styles/cards.css";
import "./styles/modal.css";
import "./styles/pages.css";
import "./styles/homepage.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);