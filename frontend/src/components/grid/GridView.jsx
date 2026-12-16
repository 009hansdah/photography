import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GridItem from "./GridItem";
import useResponsiveColumns from "../../hooks/useResponsiveColumns";

export default function GridView({ photos, onPhotoClick }) {
  const [activeFilter, setActiveFilter] = useState("all");

  const filterOptions = useMemo(() => {
    const categories = new Set();
    const places = new Set();

    photos.forEach((p) => {
      if (p.category) categories.add(p.category);
      const place = typeof p.location === "string" ? p.location : p.location?.name;
      if (place) places.add(place);
    });

    return [
      { key: "all", label: "All", type: "all" },
      ...[...categories].sort().map((c) => ({
        key: `cat:${c}`,
        label: c.charAt(0).toUpperCase() + c.slice(1),
        type: "category",
        value: c,
      })),
      ...[...places].sort().map((pl) => ({
        key: `place:${pl}`,
        label: pl,
        type: "place",
        value: pl,
      })),
    ];
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    if (activeFilter === "all") return photos;
    if (activeFilter.startsWith("cat:")) {
      const cat = activeFilter.slice(4);
      return photos.filter((p) => p.category === cat);
    }
    if (activeFilter.startsWith("place:")) {
      const place = activeFilter.slice(6);
      return photos.filter(
        (p) => (typeof p.location === "string" ? p.location : p.location?.name) === place
      );
    }
    return photos;
  }, [photos, activeFilter]);

  const columns = useResponsiveColumns(filteredPhotos);

  // Build a flat index mapping: for each photo, find its original index in the photos array
  const getOriginalIndex = (photo) => photos.findIndex((p) => p.id === photo.id);

  return (
    <div className="grid-page">
      {filterOptions.length > 1 && (
        <div className="grid-filter-bar" role="tablist" aria-label="Filter photos by category or place">
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              role="tab"
              aria-selected={activeFilter === opt.key}
              className={`grid-filter-pill ${activeFilter === opt.key ? "is-active" : ""}`}
              onClick={() => setActiveFilter(opt.key)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid-view" style={{ "--cols": columns.length }}>
        {columns.map((col, i) => (
          <div className="grid-view__col" key={i}>
            <AnimatePresence mode="popLayout">
              {col.map((photo) => {
                const seqIndex = filteredPhotos.findIndex((p) => p.id === photo.id);
                return (
                  <motion.div
                    key={`${activeFilter}-${photo.id}`}
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    transition={{
                      duration: 0.45,
                      ease: [0.22, 1, 0.36, 1],
                      delay: Math.min(seqIndex, 12) * 0.06,
                    }}
                  >
                    <GridItem
                      photo={photo}
                      onClick={() => onPhotoClick?.(getOriginalIndex(photo))}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
