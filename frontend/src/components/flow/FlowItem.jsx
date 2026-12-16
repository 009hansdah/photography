import { motion } from "framer-motion";
import ImageWithBlurhash from "../common/ImageWithBlurhash";
import LocationTag from "../common/LocationTag";

export default function FlowItem({ photo, onClick }) {
  // All items share the same height; width is derived from aspect ratio
  const aspectRatio = photo.width / photo.height;

  return (
    <motion.figure
      className="flow-item"
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      aria-label={`View ${photo.title}`}
    >
      <ImageWithBlurhash photo={photo} sizes="(max-width: 640px) 80vw, 40vw" />
      <figcaption className="flow-item__meta">
        <LocationTag location={photo.location} />
        {photo.captured_at && (
          <div className="flow-item__details">
            <div className="flow-item__detail">
              {new Date(photo.captured_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
            </div>
          </div>
        )}
      </figcaption>
    </motion.figure>
  );
}
