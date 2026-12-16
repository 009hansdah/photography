import { useMemo } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures";
import AutoScroll from "embla-carousel-auto-scroll";
import FlowItem from "./FlowItem";

/**
 * Randomly pick `count` items from `arr` using Fisher-Yates shuffle,
 * returning a new shuffled subset each call.
 */
function randomSubset(arr, count) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export default function FlowTrackEmbla({ photos, onPhotoClick }) {
  // Randomly select 15 photos in random order — memoised per mount
  // (empty dep array equivalent via useMemo with [])
  const selected = useMemo(() => randomSubset(photos, 15), [photos]);

  // Embla needs total slide width > 2× viewport for seamless loop.
  // With 15 variable-width slides this can be tight on ultrawide monitors,
  // so we triple to guarantee it. Embla's loop engine handles the wrap.
  const slides = useMemo(() => [...selected, ...selected, ...selected], [selected]);

  const [emblaRef] = useEmblaCarousel(
    {
      loop: true,
      dragFree: true,
      align: "start",
      containScroll: false,
      watchSlides: true,
    },
    [
      WheelGesturesPlugin(),
      AutoScroll({
        playOnInit: true,
        stopOnInteraction: false,
        speed: 0.8,
      }),
    ]
  );

  return (
    <div className="flow-embla">
      <div className="flow-embla__viewport" ref={emblaRef}>
        <div className="flow-embla__container">
          {slides.map((p, i) => (
            <div
              className="flow-embla__slide"
              key={`${p.id}-${i}`}
              style={{ flex: "0 0 auto" }}
            >
              <FlowItem
                photo={p}
                onClick={() => onPhotoClick?.(i % selected.length)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
