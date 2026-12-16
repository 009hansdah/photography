import { motion, AnimatePresence } from "framer-motion";
import GridItem from "./GridItem";
import useResponsiveColumns from "../../hooks/useResponsiveColumns";

export default function GridView({ photos, onPhotoClick }) {
  const columns = useResponsiveColumns(photos);

  // Build a flat index mapping: for each photo, find its original index in the photos array
  const getOriginalIndex = (photo) => photos.findIndex((p) => p.id === photo.id);

  return (
    <div className="grid-view" style={{ "--cols": columns.length }}>
      {columns.map((col, i) => (
        <div className="grid-view__col" key={i}>
          <AnimatePresence>
            {col.map((photo) => (
              <motion.div
                key={photo.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: getOriginalIndex(photo) * 0.08 }}
              >
                <GridItem
                  photo={photo}
                  onClick={() => onPhotoClick?.(getOriginalIndex(photo))}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
