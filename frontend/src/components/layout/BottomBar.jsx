import { useSettings } from "../../api/client";

export default function BottomBar() {
  const { data: settings } = useSettings();
  return (
    <div className="bottom-bar" id="bottom-bar">
      <div className="bottom-bar__right">
        <a
          href={settings?.linkedin_url}
          target="_blank"
          rel="noopener noreferrer"
          className="bottom-bar__social-icon"
          aria-label="LinkedIn"
          id="bottom-linkedin"
          style={{ pointerEvents: settings?.linkedin_url ? "auto" : "none", opacity: settings?.linkedin_url ? 1 : 0.5 }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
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
        <a
          href={settings?.instagram_url}
          target="_blank"
          rel="noopener noreferrer"
          className="bottom-bar__social-icon"
          aria-label="Instagram"
          id="bottom-instagram"
          style={{ pointerEvents: settings?.instagram_url ? "auto" : "none", opacity: settings?.instagram_url ? 1 : 0.5 }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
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
      </div>
    </div>
  );
}
