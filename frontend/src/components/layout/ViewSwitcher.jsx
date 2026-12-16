import { motion } from "framer-motion";

const VIEWS = [
  {
    key: "flow",
    label: "Flow",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="6" width="6" height="12" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="10" y="4" width="6" height="16" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="18" y="7" width="4" height="10" rx="1" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    key: "grid",
    label: "Grid",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
];

export default function ViewSwitcher({ activeView, onViewChange }) {
  return (
    <div className="view-switcher" role="tablist" id="view-switcher">
      {VIEWS.map((v) => (
        <button
          key={v.key}
          role="tab"
          aria-selected={activeView === v.key}
          className={`view-switcher__btn ${activeView === v.key ? "is-active" : ""}`}
          onClick={() => onViewChange(v.key)}
          id={`view-switcher-${v.key}`}
        >
          {activeView === v.key && (
            <motion.span
              layoutId="view-pill"
              className="view-switcher__pill"
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
            />
          )}
          <span className="view-switcher__icon" style={{ position: "relative", zIndex: 10 }}>
            {v.icon}
          </span>
          <span style={{ position: "relative", zIndex: 10 }}>{v.label}</span>
        </button>
      ))}
    </div>
  );
}
