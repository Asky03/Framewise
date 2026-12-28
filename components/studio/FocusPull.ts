import { useEffect, useRef, useState } from "react";
import { cabin } from "../../lib/optics/studio";

export function useFocusPull(distance: number, subject: number, update: (value: number) => void) {
  const frame = useRef<number | null>(null);
  const [running, setRunning] = useState(false);
  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);
  function stop() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setRunning(false);
  }
  function play() {
    if (running) return stop();
    const end = Math.abs(distance - subject) < Math.abs(distance - cabin) ? cabin : subject;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return update(end);
    const start = performance.now();
    setRunning(true);
    const tick = (time: number) => {
      const u = Math.min(1, Math.max(0, (time - start) / 1800));
      // Ease the optical power (1/distance), not the distance in metres.
      const t = u * u * (3 - 2 * u);
      update(Math.round(10 / ((1 - t) / distance + t / end)) / 10);
      if (u < 1) frame.current = requestAnimationFrame(tick);
      else stop();
    };
    frame.current = requestAnimationFrame(tick);
  }
  return { running, play, stop };
}
