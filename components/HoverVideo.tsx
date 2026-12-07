"use client";
import { useEffect, useRef } from "react";

// Plays muted and loops while it's on screen, and pauses when scrolled away (saves battery and data).
// If the visitor has "reduce motion" turned on, it stays on the first frame and plays on hover instead.
export default function HoverVideo({ src, className = "" }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // browsers only allow autoplay when muted
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    const tryPlay = () => { if (visible && !reduceMotion) v.play().catch(() => {}); };

    const io = new IntersectionObserver(
      ([entry]) => { visible = entry.isIntersecting; if (visible) tryPlay(); else v.pause(); },
      { threshold: 0.25 }
    );
    io.observe(v);
    v.addEventListener("canplay", tryPlay); // start as soon as enough of the video has loaded

    let retried = false;
    const onError = () => { if (!retried) { retried = true; setTimeout(() => v.load(), 1500); } }; // one retry if it fails to load
    v.addEventListener("error", onError);

    return () => { io.disconnect(); v.removeEventListener("canplay", tryPlay); v.removeEventListener("error", onError); };
  }, [src]);

  return (
    <video
      ref={ref} src={`${src}#t=0.1`} muted loop playsInline preload="auto" className={className}
      onMouseEnter={() => { ref.current?.play().catch(() => {}); }}
    />
  );
}
