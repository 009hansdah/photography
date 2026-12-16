import { useRef, useCallback } from "react";

const SWIPE_THRESHOLD = 50; // minimum px distance to count as a swipe
const SWIPE_MAX_TIME = 300; // max ms for the gesture

/**
 * Returns touch event handlers (onTouchStart, onTouchEnd)
 * that detect horizontal swipes and call onSwipeLeft / onSwipeRight.
 */
export default function useSwipe({ onSwipeLeft, onSwipeRight }) {
  const touchRef = useRef(null);

  const onTouchStart = useCallback((e) => {
    const touch = e.changedTouches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY, t: Date.now() };
  }, []);

  const onTouchEnd = useCallback(
    (e) => {
      if (!touchRef.current) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchRef.current.x;
      const dy = touch.clientY - touchRef.current.y;
      const dt = Date.now() - touchRef.current.t;
      touchRef.current = null;

      // Ignore if the gesture took too long or was more vertical than horizontal
      if (dt > SWIPE_MAX_TIME || Math.abs(dy) > Math.abs(dx)) return;

      if (dx < -SWIPE_THRESHOLD) {
        onSwipeLeft?.();
      } else if (dx > SWIPE_THRESHOLD) {
        onSwipeRight?.();
      }
    },
    [onSwipeLeft, onSwipeRight]
  );

  return { onTouchStart, onTouchEnd };
}
