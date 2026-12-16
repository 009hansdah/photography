import { useState } from "react";

export default function ImageWithBlurhash({ photo, sizes }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="image-frame"
      style={{ aspectRatio: `${photo.width}/${photo.height}` }}
    >
      {/* Simple placeholder gradient instead of blurhash lib for static build */}
      {!loaded && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
            animation: "pulse 1.5s ease-in-out infinite alternate",
          }}
        />
      )}
      <img
        src={photo.srcset?.["1600"] || photo.image}
        srcSet={
          photo.srcset
            ? `${photo.srcset["480"]} 480w, ${photo.srcset["800"]} 800w, ${photo.srcset["1600"]} 1600w, ${photo.srcset["2400"]} 2400w`
            : undefined
        }
        sizes={sizes}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        style={{
          opacity: loaded ? 1 : 0,
          transition: "opacity 0.5s ease",
        }}
        alt={photo.title || `Photo — ${photo.location?.name || ""}`}
      />
    </div>
  );
}
