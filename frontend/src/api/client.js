import { useQuery } from "@tanstack/react-query";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * Fetch photos from the DRF API.
 * Falls back to empty array if API is unavailable.
 */
export function usePhotos({ album, orientation, ordering = "order" } = {}) {
  return useQuery({
    queryKey: ["photos", { album, orientation, ordering }],
    queryFn: async () => {
      const params = new URLSearchParams({
        ordering,
        ...(album && { album }),
        ...(orientation && { orientation }),
      });
      const res = await fetch(`${BASE_URL}/api/v1/photos/?${params}`);
      if (!res.ok) throw new Error("Failed to fetch photos");
      const data = await res.json();
      // DRF paginated response has { results: [...] }
      return data.results || data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
}

/**
 * Fetch a single album by slug.
 */
export function useAlbum(slug) {
  return useQuery({
    queryKey: ["album", slug],
    queryFn: async () => {
      const res = await fetch(`${BASE_URL}/api/v1/albums/${slug}/`);
      if (!res.ok) throw new Error("Failed to fetch album");
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
    enabled: !!slug,
  });
}

/**
 * Fetch site settings.
 */
export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/v1/settings/`);
        if (!res.ok) throw new Error("Failed to fetch settings");
        return await res.json();
      } catch (err) {
        console.warn("Failed to fetch settings, using fallback data.", err);
        return {
          instagram_url: import.meta.env.VITE_INSTAGRAM_URL || "https://instagram.com",
          linkedin_url: import.meta.env.VITE_LINKEDIN_URL || "https://linkedin.com",
        };
      }
    },
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}
