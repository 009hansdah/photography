import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import FlowItem from "./FlowItem";

export default function FlowTrack({ photos, onPhotoClick }) {
  const trackRef = useRef(null);
  const wrapperRef = useRef(null);
  const tweenRef = useRef(null);

  // Duplicate photos for seamless infinite loop
  const loopedPhotos = [...photos, ...photos];

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // Wait for images to render and establish track width
    const timer = setTimeout(() => {
      // Width of one full set of photos
      const singleSetWidth = track.scrollWidth / 2;
      if (singleSetWidth <= 0) return;

      const ctx = gsap.context(() => {
        tweenRef.current = gsap.to(track, {
          x: -singleSetWidth,
          duration: photos.length * 5, // ~5s per photo — relaxed pace
          ease: "none",
          repeat: -1, // infinite
        });
      });

      track._gsapCleanup = () => {
        ctx.revert();
      };
    }, 200);

    return () => {
      clearTimeout(timer);
      if (trackRef.current?._gsapCleanup) {
        trackRef.current._gsapCleanup();
      }
    };
  }, [photos]);

  return (
    <div ref={wrapperRef} className="flow-wrapper">
      <div ref={trackRef} className="flow-track">
        {loopedPhotos.map((p, i) => (
          <FlowItem
            key={`${p.id}-${i}`}
            photo={p}
            onClick={() => onPhotoClick?.(i % photos.length)}
          />
        ))}
      </div>
    </div>
  );
}
