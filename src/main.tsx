import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Garden, validSections } from "./Garden";
import "./styles.css";
import "./content-library.css";

const pathParts = window.location.pathname.split("/").filter(Boolean);
const section = pathParts[0] ?? "home";
const slug = pathParts[1] ?? "";
const activeSection = validSections.includes(section) ? section : "home";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Garden section={activeSection} slug={slug} />
  </StrictMode>,
);
