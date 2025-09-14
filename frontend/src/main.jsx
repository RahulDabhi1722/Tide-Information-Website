import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "./utils/reactWarningDebug.js";
import { applyJsxAttributeFix } from "./utils/jsxAttributeFix.js";

applyJsxAttributeFix();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
