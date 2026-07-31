import { useEffect } from "react";
import Lenis from "lenis";

export let lenis: Lenis;

export default function SmoothScroll() {
  useEffect(() => {
    lenis = new Lenis({
      duration: 2,
      smoothWheel: true,
      wheelMultiplier: 0.75,
      touchMultiplier: 1.5,    
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => lenis.destroy();
  }, []);

  return null;
}