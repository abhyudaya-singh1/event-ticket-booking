/**
 * Motion that needs choreography, in one place.
 *
 * GSAP earns its place here for the dialog: a native <dialog> has no exit
 * animation of its own, and the close has to run a timeline and then remove
 * the element from the top layer. Everything else in the app is CSS.
 */
import { gsap } from "gsap";

export const DURATION = {
  press: 0.14,
  enter: 0.24,
  exit: 0.16,
};

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function animateDialogIn(panel) {
  if (!panel) return;
  gsap.killTweensOf(panel);
  if (prefersReducedMotion()) {
    gsap.set(panel, { opacity: 1, scale: 1, y: 0 });
    return;
  }
  // Nothing appears from nothing: the panel starts at 0.97, not 0.
  gsap.fromTo(
    panel,
    { opacity: 0, scale: 0.97, y: 10 },
    { opacity: 1, scale: 1, y: 0, duration: DURATION.enter, ease: "power3.out" },
  );
}

export function animateDialogOut(panel, onComplete) {
  if (!panel) {
    onComplete?.();
    return;
  }
  gsap.killTweensOf(panel);
  if (prefersReducedMotion()) {
    onComplete?.();
    return;
  }
  gsap.to(panel, {
    opacity: 0,
    scale: 0.98,
    y: 4,
    duration: DURATION.exit,
    ease: "power2.in",
    onComplete,
  });
}

/** A short, single pulse: confirms which number changed without moving layout. */
export function pulseValue(node) {
  if (!node || prefersReducedMotion()) return;
  gsap.killTweensOf(node);
  gsap.fromTo(
    node,
    { scale: 1 },
    {
      scale: 1.08,
      duration: 0.16,
      yoyo: true,
      repeat: 1,
      ease: "power2.out",
      transformOrigin: "right center",
      clearProps: "transform",
    },
  );
}

export function animateNoticeIn(node) {
  if (!node || prefersReducedMotion()) return;
  gsap.killTweensOf(node);
  gsap.fromTo(
    node,
    { opacity: 0, y: -6 },
    { opacity: 1, y: 0, duration: 0.2, ease: "power2.out", clearProps: "transform" },
  );
}

export function animatePageIn(node) {
  if (!node || prefersReducedMotion()) return;
  gsap.killTweensOf(node);
  gsap.fromTo(
    node,
    { opacity: 0, y: 6 },
    { opacity: 1, y: 0, duration: 0.22, ease: "power2.out", clearProps: "transform" },
  );
}
