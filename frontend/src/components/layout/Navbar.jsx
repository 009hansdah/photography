import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSettings } from "../../api/client";

export default function Navbar({ currentPage, onPageChange }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: settings, isError, error } = useSettings();

  if (isError) {
    console.error("useSettings error:", error);
  }

  return (
    <>
      <nav className="navbar" id="main-nav">
        <div className="navbar__left">
          <button
            className="navbar__hamburger"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
            id="nav-hamburger"
          >
            <span
              style={
                mobileOpen
                  ? { transform: "rotate(45deg) translate(3px, 3px)" }
                  : {}
              }
            />
            <span style={mobileOpen ? { opacity: 0 } : {}} />
            <span
              style={
                mobileOpen
                  ? { transform: "rotate(-45deg) translate(4px, -4px)" }
                  : {}
              }
            />
          </button>

          <a href="#" onClick={(e) => { e.preventDefault(); onPageChange("portfolio"); setMobileOpen(false); }} className="navbar__logo" id="nav-logo" color="var(--color-ink)">
            HANSDAH
          </a>
        </div>

        <ul className="navbar__links" id="nav-links">
          <li>
            <a href="#" onClick={(e) => { e.preventDefault(); onPageChange("portfolio"); }} className={`navbar__link ${currentPage === "portfolio" ? "is-active" : ""}`}>
              Portfolio
            </a>
          </li>
          <li>
            <a href="#" onClick={(e) => { e.preventDefault(); onPageChange("about"); }} className={`navbar__link ${currentPage === "about" ? "is-active" : ""}`}>
              About
            </a>
          </li>
          <li>
            <a href="#" onClick={(e) => { e.preventDefault(); onPageChange("contact"); }} className={`navbar__link ${currentPage === "contact" ? "is-active" : ""}`}>
              Contact
            </a>
          </li>
        </ul>

        <div className="navbar__right">
          <div className="navbar__social">
            <a
              href={settings?.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="navbar__social-icon"
              aria-label="Instagram"
              id="nav-instagram"
              style={{ pointerEvents: settings?.instagram_url ? "auto" : "none", opacity: settings?.instagram_url ? 1 : 0.5 }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect
                  x="2"
                  y="2"
                  width="20"
                  height="20"
                  rx="5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" />
              </svg>
            </a>
            <a
              href={settings?.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="navbar__social-icon"
              aria-label="LinkedIn"
              id="nav-linkedin"
              style={{ pointerEvents: settings?.linkedin_url ? "auto" : "none", opacity: settings?.linkedin_url ? 1 : 0.5 }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <rect
                  x="2"
                  y="9"
                  width="4"
                  height="12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="4"
                  cy="4"
                  r="2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </a>
          </div>

          <button className="navbar__cta" id="nav-cta">
            <span>Connect</span>
            <span className="navbar__cta-plus">+</span>
          </button>
        </div>
      </nav>

      {/* Mobile Nav Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-nav-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            id="mobile-nav-overlay"
          >
            <a
              href="#"
              className={`navbar__link ${currentPage === "portfolio" ? "is-active" : ""}`}
              onClick={(e) => { e.preventDefault(); onPageChange("portfolio"); setMobileOpen(false); }}
            >
              Portfolio
            </a>
            <a
              href="#"
              className={`navbar__link ${currentPage === "about" ? "is-active" : ""}`}
              onClick={(e) => { e.preventDefault(); onPageChange("about"); setMobileOpen(false); }}
            >
              About
            </a>
            <a
              href="#"
              className={`navbar__link ${currentPage === "contact" ? "is-active" : ""}`}
              onClick={(e) => { e.preventDefault(); onPageChange("contact"); setMobileOpen(false); }}
            >
              Contact
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
