import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Keeps the energy orb tied to the real document scroll position.
 * The value in sectionScrollRef is piecewise: each section's top maps to its
 * matching checkpoint, so unequal section heights do not distort the path.
 */
export function useActiveSection(sectionIds) {
  const [activeId, setActiveId] = useState(sectionIds[0] || "home");
  const sectionScrollRef = useRef(0);
  const lockRef = useRef(false);
  const lockedTargetIndexRef = useRef(null);
  const lockTimerRef = useRef(null);

  const clearNavigationLock = useCallback(() => {
    lockRef.current = false;
    lockedTargetIndexRef.current = null;
    if (lockTimerRef.current) {
      clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
  }, []);

  const finishNavigation = useCallback(() => {
    // Keep the orb exactly on the clicked checkpoint after smooth scrolling.
    // Do not immediately remap the browser's final scrollY: scrollIntoView
    // can settle a few pixels away from the measured section top.
    if (lockedTargetIndexRef.current !== null) {
      sectionScrollRef.current = lockedTargetIndexRef.current;
    }
    clearNavigationLock();
  }, [clearNavigationLock]);

  const lockActiveSection = useCallback((targetId) => {
    const targetIndex = sectionIds.indexOf(targetId);
    setActiveId(targetId);

    // Move the orb to the selected checkpoint immediately. The real scroll
    // position will take over as soon as smooth scrolling begins.
    if (targetIndex >= 0) {
      sectionScrollRef.current = targetIndex;
      lockedTargetIndexRef.current = targetIndex;
    }

    lockRef.current = true;
    if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    // Fallback for browsers that do not dispatch scrollend.
    lockTimerRef.current = setTimeout(() => {
      finishNavigation();
    }, 1800);
  }, [finishNavigation]);

  useEffect(() => () => finishNavigation(), [finishNavigation]);

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!elements.length) return;

    const visibleRatios = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.intersectionRatio);
        });
        if (lockRef.current) return;

        // Prefer the section with the greatest visible area.
        let bestId = null;
        let bestRatio = 0;
        sectionIds.forEach((id) => {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });
        if (bestId) setActiveId((prev) => (prev === bestId ? prev : bestId));
      },
      {
        rootMargin: "-18% 0px -36% 0px",
        threshold: [0, 0.1, 0.25, 0.45, 0.65, 0.85],
      }
    );
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [sectionIds]);

  useEffect(() => {
    let rafId = 0;
    let sectionStops = [];

    const measureStops = () => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

      sectionStops = sectionIds.map((id, index) => {
        if (index === 0) return 0;
        const element = document.getElementById(id);
        if (!element) return (index / (sectionIds.length - 1)) * maxScroll;

        // Every checkpoint, including Contact, maps to its section's real
        // document position rather than an assumed equal-scroll interval.
        const top = element.getBoundingClientRect().top + window.scrollY;
        return Math.max(0, Math.min(maxScroll, top));
      });

      for (let i = 1; i < sectionStops.length; i++) {
        sectionStops[i] = Math.max(sectionStops[i], sectionStops[i - 1]);
      }
    };

    const updateProgress = () => {
      rafId = 0;

      // During checkpoint-triggered smooth navigation, preserve the target
      // index set by lockActiveSection. Reading the old/intermediate scrollY
      // here would briefly pull the orb away from the clicked checkpoint.
      if (lockRef.current) return;

      if (!sectionStops.length) measureStops();
      const y = window.scrollY;
      const last = sectionStops.length - 1;

      if (last <= 0 || y <= sectionStops[0]) {
        sectionScrollRef.current = 0;
        return;
      }
      if (y >= sectionStops[last]) {
        sectionScrollRef.current = last;
        return;
      }

      for (let i = 0; i < last; i++) {
        const start = sectionStops[i];
        const end = sectionStops[i + 1];
        if (y >= start && y <= end) {
          const span = end - start;
          sectionScrollRef.current = i + (span > 0 ? (y - start) / span : 0);
          return;
        }
      }
    };

    const scheduleProgress = () => {
      if (!rafId) rafId = requestAnimationFrame(updateProgress);
    };

    // A physical scroll gesture must cancel any in-flight checkpoint animation.
    const interruptProgrammaticScroll = () => {
      clearNavigationLock();
      // 'instant' cancels the browser's ongoing smooth-scroll animation
      // without changing the current scroll position.
      window.scrollTo({ top: window.scrollY, behavior: "instant" });
      scheduleProgress();
    };

    const onScrollEnd = () => {
      if (lockRef.current) {
        finishNavigation();
      } else {
        updateProgress();
      }
    };

    const onResize = () => {
      measureStops();
      updateProgress();
    };

    measureStops();
    updateProgress();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            measureStops();
            updateProgress();
          })
        : null;
    if (resizeObserver) {
      elementsForObservation().forEach((el) => resizeObserver.observe(el));
      resizeObserver.observe(document.body);
    }

    function elementsForObservation() {
      return sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    }

    window.addEventListener("scroll", scheduleProgress, { passive: true });
    window.addEventListener("scrollend", onScrollEnd, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("wheel", interruptProgrammaticScroll, { passive: true });
    window.addEventListener("touchstart", interruptProgrammaticScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleProgress);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", interruptProgrammaticScroll);
      window.removeEventListener("touchstart", interruptProgrammaticScroll);
    };
  }, [sectionIds, clearNavigationLock, finishNavigation]);

  const activeIndex = Math.max(0, sectionIds.indexOf(activeId));
  return { activeId, activeIndex, sectionScrollRef, lockActiveSection };
}
