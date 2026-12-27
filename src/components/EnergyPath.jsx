import { useEffect, useMemo, useRef, useState } from "react";
import { Milestone } from "./Milestone";

/**
 * Top-to-bottom continuous cubic Bézier S-curve pathway (desktop/tablet right side).
 * Strictly monotonic vertically (increasing y) from:
 *   Start (p = 0.00): 01 Home     -> (1190, 112) [top]
 *   End   (p = 1.00): 07 Contact  -> (1208, 738) [bottom]
 */
const DESKTOP_ENERGY_PATH =
  "M 1190 112 " +
  "C 1090 128, 756 126, 760 208 " +
  "C 764 290, 1268 258, 1264 348 " +
  "C 1260 434, 728 398, 732 486 " +
  "C 736 566, 1244 532, 1240 612 " +
  "C 1236 676, 808 652, 814 704 " +
  "C 820 742, 1110 732, 1208 738";

/**
 * Mobile adapted bottom S-wave dock preserving exact 01 Home -> 07 Contact sequence.
 */
const MOBILE_ENERGY_PATH =
  "M 24 38 " +
  "C 64 16, 112 58, 152 36 " +
  "C 192 14, 240 58, 280 36 " +
  "C 320 14, 368 54, 404 34";

const MILESTONE_CONFIG = [
  { id: "home", number: "01", label: "Home", desktopProgress: 0.0, mobileProgress: 0.0, stemD: 28, fontD: 23 },
  { id: "about", number: "02", label: "About", desktopProgress: 0.165, mobileProgress: 0.167, stemD: 30, fontD: 24 },
  { id: "skills", number: "03", label: "Skills", desktopProgress: 0.345, mobileProgress: 0.333, stemD: 30, fontD: 24 },
  { id: "projects", number: "04", label: "Projects", desktopProgress: 0.525, mobileProgress: 0.5, stemD: 30, fontD: 24 },
  { id: "experience", number: "05", label: "Experience", desktopProgress: 0.70, mobileProgress: 0.667, stemD: 28, fontD: 23 },
  { id: "achievements", number: "06", label: "Achievements", desktopProgress: 0.85, mobileProgress: 0.833, stemD: 26, fontD: 22 },
  { id: "contact", number: "07", label: "Contact", desktopProgress: 1.0, mobileProgress: 1.0, stemD: 26, fontD: 23 },
];

export function EnergyPath({
  sectionScrollRef,
  onSelectMilestone,
}) {
  const [hoveredId, setHoveredId] = useState(null);
  const [markerPoints, setMarkerPoints] = useState([]);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 820 : false
  );

  const pathRef = useRef(null);
  const drawnPathRef = useRef(null);
  const drawnGlowRef = useRef(null);
  const orbRef = useRef(null);
  const milestoneElsRef = useRef([]);
  const progressRef = useRef(0);
  const hoveredProgressRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 820px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const pathData = useMemo(
    () => (isMobile ? MOBILE_ENERGY_PATH : DESKTOP_ENERGY_PATH),
    [isMobile]
  );

  // Calculate all 7 checkpoint positions directly from the single SVG <path>
  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const recalc = () => {
      const totalLength = pathEl.getTotalLength();
      if (!totalLength) return;

      const computed = MILESTONE_CONFIG.map((cfg, idx) => {
        const progress = isMobile ? cfg.mobileProgress : cfg.desktopProgress;
        const pt = pathEl.getPointAtLength(progress * totalLength);
        return {
          id: cfg.id,
          number: cfg.number,
          label: cfg.label,
          index: idx,
          progress,
          x: pt.x,
          y: pt.y,
          stemHeight: cfg.stemD,
          fontSize: cfg.fontD,
          pinRadius: 3.1,
          labelOffsetY: -12,
        };
      });

      setMarkerPoints(computed);
    };

    recalc();
    window.addEventListener("resize", recalc, { passive: true });
    return () => window.removeEventListener("resize", recalc);
  }, [pathData, isMobile]);

  // Clear hover state immediately when scrolling manually
  useEffect(() => {
    const clearHover = () => setHoveredId(null);
    window.addEventListener("wheel", clearHover, { passive: true });
    window.addEventListener("touchmove", clearHover, { passive: true });
    return () => {
      window.removeEventListener("wheel", clearHover);
      window.removeEventListener("touchmove", clearHover);
    };
  }, []);

  // Track hovered checkpoint smoothly
  useEffect(() => {
    if (!hoveredId) {
      hoveredProgressRef.current = null;
      return;
    }
    const targetCfg = MILESTONE_CONFIG.find((m) => m.id === hoveredId);
    hoveredProgressRef.current = targetCfg
      ? isMobile
        ? targetCfg.mobileProgress
        : targetCfg.desktopProgress
      : null;
  }, [hoveredId, isMobile]);

  // Single unified rAF loop driving:
  //   1. Progressive line drawing (strokeDashoffset)
  //   2. Luminous energy orb position (getPointAtLength)
  //   3. Progressive checkpoint reveal (is-visited / is-active / is-upcoming)
  // All computed from the EXACT same normalized progress value p ∈ [0, 1].
  useEffect(() => {
    const pathEl = pathRef.current;
    const drawnEl = drawnPathRef.current;
    const glowEl = drawnGlowRef.current;
    const orbEl = orbRef.current;
    if (!pathEl || !orbEl) return;

    const totalLength = pathEl.getTotalLength();
    if (!totalLength) return;

    if (drawnEl) drawnEl.style.strokeDasharray = `${totalLength}`;
    if (glowEl) glowEl.style.strokeDasharray = `${totalLength}`;

    const checkpointStops = MILESTONE_CONFIG.map((cfg) =>
      isMobile ? cfg.mobileProgress : cfg.desktopProgress
    );
    const lastIdx = checkpointStops.length - 1;

    const getGoalProgress = () => {
      if (hoveredProgressRef.current !== null) {
        return hoveredProgressRef.current;
      }
      const raw = sectionScrollRef?.current ?? 0;
      const clampedIdx = Math.max(0, Math.min(lastIdx, raw));
      const i = Math.floor(clampedIdx);
      if (i >= lastIdx) return checkpointStops[lastIdx];

      const local = clampedIdx - i;
      return (
        checkpointStops[i] +
        local * (checkpointStops[i + 1] - checkpointStops[i])
      );
    };

    const applyProgress = (p) => {
      const clamped = Math.max(0, Math.min(1, p));
      const dist = clamped * totalLength;
      const pt = pathEl.getPointAtLength(dist);

      // 1. Move orb precisely onto the actual SVG curve
      const orbScale = isMobile ? 0.72 : 1.0;
      orbEl.setAttribute(
        "transform",
        `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) scale(${orbScale})`
      );

      // 2. Progressively draw the luminous line + glow behind the orb
      const dashOffset = (totalLength - dist).toFixed(2);
      if (drawnEl) drawnEl.style.strokeDashoffset = dashOffset;
      if (glowEl) glowEl.style.strokeDashoffset = dashOffset;

      // 3. Determine active checkpoint & toggle progressive reveal classes
      let closestIdx = 0;
      let minDelta = Infinity;
      for (let i = 0; i <= lastIdx; i++) {
        const d = Math.abs(clamped - checkpointStops[i]);
        if (d < minDelta) {
          minDelta = d;
          closestIdx = i;
        }
      }

      const nodes = milestoneElsRef.current;
      for (let i = 0; i <= lastIdx; i++) {
        const el = nodes[i];
        if (!el) continue;
        const stop = checkpointStops[i];
        const isActive = i === closestIdx;
        const isVisited = clamped >= stop - 0.015 && !isActive;

        el.classList.toggle("is-active", isActive);
        el.classList.toggle("is-visited", isVisited);
        el.classList.toggle("is-upcoming", !isActive && !isVisited);

        if (isActive) {
          el.setAttribute("aria-current", "step");
        } else {
          el.removeAttribute("aria-current");
        }
      }
    };

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    progressRef.current = getGoalProgress();
    applyProgress(progressRef.current);

    if (prefersReduced) {
      const onReducedScroll = () => applyProgress(getGoalProgress());
      window.addEventListener("scroll", onReducedScroll, { passive: true });
      return () => window.removeEventListener("scroll", onReducedScroll);
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const goal = getGoalProgress();
      const diff = goal - progressRef.current;

      if (Math.abs(diff) > 0.00015) {
        progressRef.current += diff * Math.min(1, dt * 10);
        applyProgress(progressRef.current);
      } else if (diff !== 0) {
        progressRef.current = goal;
        applyProgress(goal);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [pathData, isMobile, markerPoints.length, sectionScrollRef]);

  // Tight desktop viewBox keeps the complete S-curve inside the right column.
  const viewBox = isMobile ? "0 0 428 74" : "650 70 700 700";

  return (
    <div
      className={`energy-path-sticky ${isMobile ? "is-mobile" : ""}`}
      role="navigation"
      aria-label="Portfolio energy pathway navigation"
    >
      <svg
        className="energy-path-svg"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        aria-label="Top-to-bottom S-shaped luminous energy pathway from Home to Contact"
      >
        <defs>
          <filter id="pathGlow" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="5" />
          </filter>

          <filter id="pinGlow" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient id="orbCoreGrad" cx="42%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="52%" stopColor="#f5f8fc" stopOpacity="0.96" />
            <stop offset="86%" stopColor="#dce2ec" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="orbGlowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="30%" stopColor="rgba(236,241,248,0.42)" />
            <stop offset="65%" stopColor="rgba(205,212,224,0.12)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>

          <radialGradient id="orbAtmosphereGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="55%" stopColor="rgba(215,222,235,0.06)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>

          <radialGradient id="milestoneContactGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="42%" stopColor="rgba(235,240,248,0.36)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        </defs>

        {/* 1. Extremely subtle dim undrawn guide path (single source of truth) */}
        <path
          ref={pathRef}
          d={pathData}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={isMobile ? 1.25 : 1.5}
          strokeLinecap="round"
        />

        {/* 2. Progressive outer white glow drawn behind the orb */}
        <path
          ref={drawnGlowRef}
          d={pathData}
          fill="none"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth={isMobile ? 4.5 : 6.8}
          strokeLinecap="round"
          filter="url(#pathGlow)"
        />

        {/* 3. Progressive crisp luminous white line drawn behind the orb */}
        <path
          ref={drawnPathRef}
          d={pathData}
          fill="none"
          stroke="#ffffff"
          strokeWidth={isMobile ? 1.75 : 2.25}
          strokeLinecap="round"
        />

        {/* 4. Seven interactive checkpoints positioned directly on the SVG path */}
        <g className="milestones-layer">
          {isMobile
            ? markerPoints.map((m, idx) => (
                <g
                  key={m.id}
                  ref={(el) => {
                    milestoneElsRef.current[idx] = el;
                  }}
                  className="milestone-node milestone-node--mobile is-upcoming"
                  role="button"
                  tabIndex={0}
                  aria-label={`${m.number} ${m.label}`}
                  onClick={() => {
                    setHoveredId(null);
                    onSelectMilestone?.(m.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setHoveredId(null);
                      onSelectMilestone?.(m.id);
                    }
                  }}
                >
                  <circle cx={m.x} cy={m.y} r="22" fill="transparent" />
                  <circle
                    cx={m.x}
                    cy={m.y}
                    r="3.4"
                    fill="#ffffff"
                    className="milestone-node__dot"
                  />
                  <text
                    x={m.x}
                    y="69"
                    textAnchor="middle"
                    className="milestone-node__mobile-num"
                  >
                    {m.number}
                  </text>
                </g>
              ))
            : markerPoints.map((m, idx) => (
                <Milestone
                  key={m.id}
                  ref={(el) => {
                    milestoneElsRef.current[idx] = el;
                  }}
                  {...m}
                  onSelect={(id) => {
                    setHoveredId(null);
                    onSelectMilestone?.(id);
                  }}
                  onHoverChange={setHoveredId}
                />
              ))}
        </g>

        {/* 5. Luminous energy orb gliding along the exact curve from Home (0) to Contact (1) */}
        <g ref={orbRef} className="energy-orb">
          <circle cx="0" cy="0" r="44" fill="url(#orbAtmosphereGrad)" />
          <circle cx="0" cy="0" r="22" fill="url(#orbGlowGrad)" />
          <circle cx="0" cy="0" r="8.2" fill="url(#orbCoreGrad)" />
          <circle cx="-1.5" cy="-1.5" r="3.2" fill="#ffffff" />
        </g>
      </svg>
    </div>
  );
}
