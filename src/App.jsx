
import { useEffect, useRef } from "react";
import "./App.css";

const checkpoints = [
  {
    id: "home",
    label: "Home",
    x: 350,
    y: 855,
    labelX: 350,
    labelY: 790,
    side: "middle",
    stem: -1,
  },
  {
    id: "about",
    label: "About",
    x: 500,
    y: 703,
    labelX: 500,
    labelY: 650,
    side: "middle",
    stem: -1,
  },
  {
    id: "skills",
    label: "Skills",
    x: 720,
    y: 641,
    labelX: 720,
    labelY: 585,
    side: "middle",
    stem: -1,
  },
  {
    id: "projects",
    label: "Projects",
    x: 650,
    y: 488,
    labelX: 650,
    labelY: 435,
    side: "middle",
    stem: -1,
  },
  {
    id: "experience",
    label: "Experience",
    x: 390,
    y: 404,
    labelX: 390,
    labelY: 350,
    side: "middle",
    stem: -1,
  },
  {
    id: "achievements",
    label: "Achievements",
    x: 540,
    y: 286,
    labelX: 540,
    labelY: 235,
    side: "middle",
    stem: -1,
  },
  {
    id: "contact",
    label: "Contact",
    x: 720,
    y: 150,
    labelX: 720,
    labelY: 95,
    side: "middle",
    stem: -1,
  },
];

const PATH_DATA = `
  M 350 855
  C 400 804, 445 690, 500 703
  C 555 716, 680 705, 720 641
  C 760 577, 710 520, 650 488
  C 590 456, 430 450, 390 404
  C 350 358, 440 286, 540 286
  C 640 286, 700 250, 720 150
`;

function EnergyPath() {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const orbRef = useRef(null);

  const draggingRef = useRef(false);

  const currentProgressRef = useRef(0);
  const targetProgressRef = useRef(0);

  const samplesRef = useRef([]);
  const checkpointProgressRef = useRef([]);
  const scrollStopsRef = useRef([]);

  const pointerPositionRef = useRef(null);
  const pointerFrameRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    const pathElement = pathRef.current;
    const orb = orbRef.current;

    if (!svg || !pathElement || !orb) return;

    /* ---------------------------------
       1. SAMPLE THE SVG PATH ONCE
    --------------------------------- */

    const totalLength = pathElement.getTotalLength();
    const sampleCount = 450;
    const samples = [];

    for (let i = 0; i <= sampleCount; i++) {
      const progress = i / sampleCount;
      const point = pathElement.getPointAtLength(
        progress * totalLength
      );

      samples.push({
        x: point.x,
        y: point.y,
        progress,
      });
    }

    samplesRef.current = samples;

    /* ---------------------------------
       2. FIND CHECKPOINT PROGRESS
    --------------------------------- */

    checkpointProgressRef.current = checkpoints.map(
      (checkpoint) => {
        let nearest = samples[0];
        let smallestDistance = Infinity;

        for (const sample of samples) {
          const dx = sample.x - checkpoint.x;
          const dy = sample.y - checkpoint.y;
          const distance = dx * dx + dy * dy;

          if (distance < smallestDistance) {
            smallestDistance = distance;
            nearest = sample;
          }
        }

        return {
          id: checkpoint.id,
          progress: nearest.progress,
        };
      }
    );

    /* ---------------------------------
       3. MAP ACTUAL SECTION POSITIONS
          TO CHECKPOINT PROGRESS
    --------------------------------- */

    const updateScrollStops = () => {
      const stops = [];

      checkpoints.forEach((checkpoint, index) => {
        const section = document.getElementById(checkpoint.id);
        const checkpointData =
          checkpointProgressRef.current[index];

        if (!section || !checkpointData) return;

        const sectionTop =
          section.getBoundingClientRect().top + window.scrollY;

        stops.push({
          id: checkpoint.id,
          scrollY: sectionTop,
          progress: checkpointData.progress,
        });
      });

      stops.sort((a, b) => a.scrollY - b.scrollY);

      scrollStopsRef.current = stops;
    };

    /* ---------------------------------
       4. CONVERT SCROLL POSITION
          INTO PATH PROGRESS
    --------------------------------- */

    const getProgressFromScroll = (scrollY) => {
      const stops = scrollStopsRef.current;

      if (stops.length === 0) return 0;

      if (scrollY <= stops[0].scrollY) {
        return stops[0].progress;
      }

      const last = stops[stops.length - 1];

      if (scrollY >= last.scrollY) {
        return last.progress;
      }

      for (let i = 0; i < stops.length - 1; i++) {
        const start = stops[i];
        const end = stops[i + 1];

        if (
          scrollY >= start.scrollY &&
          scrollY <= end.scrollY
        ) {
          const distance = end.scrollY - start.scrollY;

          const amount =
            distance <= 0
              ? 0
              : (scrollY - start.scrollY) / distance;

          return (
            start.progress +
            (end.progress - start.progress) * amount
          );
        }
      }

      return last.progress;
    };

    /* ---------------------------------
       5. CONVERT PATH PROGRESS
          INTO PAGE SCROLL POSITION
    --------------------------------- */

    const getScrollFromProgress = (progress) => {
      const stops = scrollStopsRef.current;

      if (stops.length === 0) return 0;

      if (progress <= stops[0].progress) {
        return stops[0].scrollY;
      }

      const last = stops[stops.length - 1];

      if (progress >= last.progress) {
        return last.scrollY;
      }

      for (let i = 0; i < stops.length - 1; i++) {
        const start = stops[i];
        const end = stops[i + 1];

        if (
          progress >= start.progress &&
          progress <= end.progress
        ) {
          const distance = end.progress - start.progress;

          const amount =
            distance <= 0
              ? 0
              : (progress - start.progress) / distance;

          return (
            start.scrollY +
            (end.scrollY - start.scrollY) * amount
          );
        }
      }

      return last.scrollY;
    };

    /* ---------------------------------
       6. GET A POINT ON THE CACHED PATH
    --------------------------------- */

    const getPointAtProgress = (progress) => {
      const index = Math.max(
        0,
        Math.min(
          Math.round(progress * sampleCount),
          sampleCount
        )
      );

      return samples[index];
    };

    /* ---------------------------------
       7. RENDER THE ORB
    --------------------------------- */

    const renderOrb = (progress) => {
      const point = getPointAtProgress(progress);

      if (!point) return;

      orb.setAttribute(
        "transform",
        `translate(${point.x - 350} ${point.y - 855})`
      );
    };

    /* ---------------------------------
       8. CONVERT POINTER TO SVG SPACE
    --------------------------------- */

    const getSVGPoint = (event) => {
      const matrix = svg.getScreenCTM();

      if (!matrix) return null;

      const point = svg.createSVGPoint();

      point.x = event.clientX;
      point.y = event.clientY;

      return point.matrixTransform(matrix.inverse());
    };

    /* ---------------------------------
       9. FIND NEAREST PATH PROGRESS
    --------------------------------- */

    const getNearestProgress = (pointer) => {
      const cachedSamples = samplesRef.current;

      let nearestProgress = 0;
      let smallestDistance = Infinity;

      for (const sample of cachedSamples) {
        const dx = sample.x - pointer.x;
        const dy = sample.y - pointer.y;
        const distance = dx * dx + dy * dy;

        if (distance < smallestDistance) {
          smallestDistance = distance;
          nearestProgress = sample.progress;
        }
      }

      return nearestProgress;
    };

    /* ---------------------------------
       10. SCROLL -> ORB SYNCHRONIZATION
    --------------------------------- */

    const updateTargetFromScroll = () => {
      if (draggingRef.current) return;

      targetProgressRef.current =
        getProgressFromScroll(window.scrollY);
    };

    /* ---------------------------------
       11. DRAG -> SCROLL SYNCHRONIZATION
    --------------------------------- */

    const processPointerMovement = () => {
      pointerFrameRef.current = null;

      if (
        !draggingRef.current ||
        !pointerPositionRef.current
      ) {
        return;
      }

      const progress = getNearestProgress(
        pointerPositionRef.current
      );

      targetProgressRef.current = progress;

      // Move the left-side page content with the orb.
      const scrollPosition = getScrollFromProgress(progress);

      window.scrollTo({
        top: scrollPosition,
        behavior: "auto",
      });
    };

    /* ---------------------------------
       12. POINTER DOWN
    --------------------------------- */

    const handlePointerDown = (event) => {
      event.preventDefault();

      draggingRef.current = true;

      pointerPositionRef.current = getSVGPoint(event);

      event.currentTarget.setPointerCapture(event.pointerId);

      if (pointerPositionRef.current) {
        const progress = getNearestProgress(
          pointerPositionRef.current
        );

        targetProgressRef.current = progress;

        window.scrollTo({
          top: getScrollFromProgress(progress),
          behavior: "auto",
        });
      }
    };

    /* ---------------------------------
       13. POINTER MOVE
    --------------------------------- */

    const handlePointerMove = (event) => {
      if (!draggingRef.current) return;

      pointerPositionRef.current = getSVGPoint(event);

      if (pointerFrameRef.current === null) {
        pointerFrameRef.current = requestAnimationFrame(
          processPointerMovement
        );
      }
    };

    /* ---------------------------------
       14. POINTER UP
    --------------------------------- */

    const handlePointerUp = (event) => {
      if (!draggingRef.current) return;

      // Process the final pointer position.
      if (pointerPositionRef.current) {
        const progress = getNearestProgress(
          pointerPositionRef.current
        );

        targetProgressRef.current = progress;

        window.scrollTo({
          top: getScrollFromProgress(progress),
          behavior: "auto",
        });
      }

      if (pointerFrameRef.current !== null) {
        cancelAnimationFrame(pointerFrameRef.current);
        pointerFrameRef.current = null;
      }

      draggingRef.current = false;
      pointerPositionRef.current = null;

      if (orb.hasPointerCapture(event.pointerId)) {
        orb.releasePointerCapture(event.pointerId);
      }

      /* Snap only when released close to a checkpoint. */

      const currentProgress = targetProgressRef.current;

      let nearestCheckpoint = null;
      let smallestDifference = Infinity;

      for (const checkpoint of checkpointProgressRef.current) {
        const difference = Math.abs(
          checkpoint.progress - currentProgress
        );

        if (difference < smallestDifference) {
          smallestDifference = difference;
          nearestCheckpoint = checkpoint;
        }
      }

      // Small threshold prevents distant checkpoint jumps.
      const snapThreshold = 0.035;

      if (
        nearestCheckpoint &&
        smallestDifference <= snapThreshold
      ) {
        targetProgressRef.current = nearestCheckpoint.progress;

        const destinationScroll = getScrollFromProgress(
          nearestCheckpoint.progress
        );

        window.scrollTo({
          top: destinationScroll,
          behavior: "smooth",
        });
      }
    };

    /* ---------------------------------
       15. POINTER CANCEL
    --------------------------------- */

    const handlePointerCancel = () => {
      if (!draggingRef.current) return;

      if (pointerFrameRef.current !== null) {
        cancelAnimationFrame(pointerFrameRef.current);
        pointerFrameRef.current = null;
      }

      draggingRef.current = false;
      pointerPositionRef.current = null;

      updateTargetFromScroll();
    };

    /* ---------------------------------
       16. SMOOTH ORB ANIMATION
    --------------------------------- */

    const animateOrb = () => {
      const current = currentProgressRef.current;
      const target = targetProgressRef.current;

      const smoothing = draggingRef.current ? 0.32 : 0.14;

      let next = current + (target - current) * smoothing;

      if (Math.abs(target - next) < 0.0001) {
        next = target;
      }

      currentProgressRef.current = next;

      renderOrb(next);

      animationFrameRef.current =
        requestAnimationFrame(animateOrb);
    };

    /* ---------------------------------
       17. RESIZE HANDLING
    --------------------------------- */

    const handleResize = () => {
      updateScrollStops();
      updateTargetFromScroll();
    };

    /* ---------------------------------
       18. INITIALIZATION
    --------------------------------- */

    updateScrollStops();

    currentProgressRef.current =
      getProgressFromScroll(window.scrollY);

    targetProgressRef.current =
      currentProgressRef.current;

    renderOrb(currentProgressRef.current);

    orb.addEventListener("pointerdown", handlePointerDown);
    orb.addEventListener("pointermove", handlePointerMove);
    orb.addEventListener("pointerup", handlePointerUp);
    orb.addEventListener("pointercancel", handlePointerCancel);

    window.addEventListener(
      "scroll",
      updateTargetFromScroll,
      { passive: true }
    );

    window.addEventListener("resize", handleResize);

    animationFrameRef.current =
      requestAnimationFrame(animateOrb);

    /* ---------------------------------
       19. CLEANUP
    --------------------------------- */

    return () => {
      orb.removeEventListener("pointerdown", handlePointerDown);
      orb.removeEventListener("pointermove", handlePointerMove);
      orb.removeEventListener("pointerup", handlePointerUp);
      orb.removeEventListener("pointercancel", handlePointerCancel);

      window.removeEventListener(
        "scroll",
        updateTargetFromScroll
      );

      window.removeEventListener("resize", handleResize);

      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      if (pointerFrameRef.current !== null) {
        cancelAnimationFrame(pointerFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="path-stage">
      <svg
        ref={svgRef}
        className="energy-svg"
        viewBox="0 0 1000 900"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Glowing journey path connecting portfolio sections"
      >
        <defs>
          <filter
            id="ambientGlow"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="16" />
          </filter>

          <filter
            id="softGlow"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="7" />
          </filter>

          <filter
            id="edgeGlow"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="2.5" />
          </filter>

          <radialGradient id="orbGradient">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#ffffff" />
            <stop offset="80%" stopColor="#eaf0f8" />
            <stop
              offset="100%"
              stopColor="#ffffff"
              stopOpacity="0"
            />
          </radialGradient>

          <radialGradient id="orbCore">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="75%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dce6f5" />
          </radialGradient>
        </defs>

        {/* Layer 1: Ambient atmosphere */}

        <path
          d={PATH_DATA}
          fill="none"
          stroke="#ffffff"
          strokeWidth="35"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#ambientGlow)"
          opacity="0.22"
        />

        {/* Layer 2: Broad soft energy glow */}

        <path
          d={PATH_DATA}
          fill="none"
          stroke="#dce9ff"
          strokeWidth="19"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#softGlow)"
          opacity="0.65"
        />

        {/* Layer 3: Defined luminous edge */}

        <path
          d={PATH_DATA}
          fill="none"
          stroke="#ffffff"
          strokeWidth="8"
          strokeLinecap="round"
          filter="url(#edgeGlow)"
          opacity="0.85"
        />

        {/* Layer 4: Dark separation underneath core */}

        <path
          d={PATH_DATA}
          fill="none"
          stroke="#101114"
          strokeWidth="5.5"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* Layer 5: Clean central energy line */}

        <path
          ref={pathRef}
          className="journey-track"
          d={PATH_DATA}
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Checkpoints */}

        {checkpoints.map((point) => (
          <a
            key={point.id}
            href={`#${point.id}`}
            className="path-checkpoint"
            aria-label={`Go to ${point.label}`}
          >
            <line
              className={
                point.id === "home"
                  ? "checkpoint-stem-outline checkpoint-stem-outline-home"
                  : "checkpoint-stem-outline"
              }
              x1={point.x}
              y1={point.y}
              x2={point.x}
              y2={point.y + point.stem * 43}
            />

            <line
              className={
                point.id === "home"
                  ? "checkpoint-stem checkpoint-stem-home"
                  : "checkpoint-stem"
              }
              x1={point.x}
              y1={point.y}
              x2={point.x}
              y2={point.y + point.stem * 43}
            />

            {point.id !== "home" && (
              <>
                <circle
                  className="checkpoint-ring"
                  cx={point.x}
                  cy={point.y}
                  r="7"
                />

                <circle
                  className="checkpoint-dot"
                  cx={point.x}
                  cy={point.y}
                  r="4.5"
                />
              </>
            )}

            <text
              x={point.labelX}
              y={point.labelY}
              textAnchor={point.side}
            >
              {point.label}
            </text>
          </a>
        ))}

        {/* Draggable energy orb */}

        <g
          ref={orbRef}
          className="energy-orb"
          aria-label="Drag the energy orb to navigate the portfolio"
        >
          {/* Larger invisible interaction area */}

          <circle
            cx="350"
            cy="855"
            r="48"
            fill="transparent"
            pointerEvents="all"
          />

          <circle
            className="orb-outer-glow"
            cx="350"
            cy="855"
            r="43"
          />

          <circle
            cx="350"
            cy="855"
            r="25"
            fill="url(#orbGradient)"
            opacity="0.9"
          />

          <circle
            cx="350"
            cy="855"
            r="13"
            className="orb-outline"
          />

          <circle
            cx="350"
            cy="855"
            r="10"
            fill="url(#orbCore)"
            className="orb-core"
          />

          <circle
            cx="346"
            cy="851"
            r="3"
            fill="#ffffff"
            opacity="0.9"
          />
        </g>
      </svg>
    </div>
  );
}

function App() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#home">
          SC.
        </a>

        <nav aria-label="Main navigation">
          {checkpoints.map((point) => (
            <a href={`#${point.id}`} key={point.id}>
              {point.label}
            </a>
          ))}
        </nav>
      </header>

      {/* Fixed pathway */}

      <EnergyPath />

      {/* Hero section */}

      <section className="hero" id="home">
        <div className="hero-copy">
          <span className="eyebrow">PORTFOLIO</span>

          <h1>
            Beyond
            <br />
            The Code
          </h1>

          <span className="title-rule" />

          <p className="hero-description">
            A 3D interactive portfolio that explores my work,
            skills and experiences.
          </p>

          <div className="hero-actions">
            <a className="button button-primary" href="#about">
              Start the Journey <span>→</span>
            </a>

            <a
              className="button button-secondary"
              href="/resume/resume.pdf"
              download
            >
              Resume <span>↓</span>
            </a>
          </div>
        </div>
      </section>

      {/* Portfolio sections */}

      <div className="section-placeholders">
        {checkpoints.slice(1).map((point, index) => (
          <section id={point.id} key={point.id}>
            <span>
              {String(index + 1).padStart(2, "0")} / PORTFOLIO
            </span>

            <h2>{point.label}</h2>
          </section>
        ))}
      </div>
    </main>
  );
}

export default App;
