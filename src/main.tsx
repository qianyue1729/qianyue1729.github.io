import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Garden, validSections } from "./Garden";
import "./styles.css";
import "./content-library.css";

const section = window.location.pathname.split("/").filter(Boolean)[0] ?? "home";
const activeSection = validSections.includes(section) ? section : "home";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Garden section={activeSection} />
  </StrictMode>,
);
