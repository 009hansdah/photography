import { motion } from "framer-motion";
import ImageWithBlurhash from "../common/ImageWithBlurhash";
import LocationTag from "../common/LocationTag";

export default function GridItem({ photo, onClick }) {
  return (
    <motion.div
      className="grid-item"
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      aria-label={`View ${photo.title}`}
    >
      <ImageWithBlurhash
        photo={photo}
        sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
      />
      <div className="grid-item__caption">
        <LocationTag location={photo.location} />
        {photo.captured_at && (
          <div className="grid-item__details">
            <div className="grid-item__detail">
              {new Date(photo.captured_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
