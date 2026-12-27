import { useCallback, useEffect, useRef, useState } from "react";
import { EnergyPath } from "./components/EnergyPath";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Skills } from "./components/Skills";
import { Projects } from "./components/Projects";
import { Experience } from "./components/Experience";
import { Achievements } from "./components/Achievements";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { milestones } from "./data/portfolioData";
import { useActiveSection } from "./hooks/useActiveSection";
import "./App.css";

const SECTION_IDS = milestones.map((m) => m.id);

export default function App() {
  const { activeId, activeIndex, sectionScrollRef, lockActiveSection } =
    useActiveSection(SECTION_IDS);
  const [notice, setNotice] = useState("");
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const showNotice = useCallback((message) => {
    setNotice(message);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(""), 3200);
  }, []);

  const handleNavigate = useCallback(
    (targetId) => {
      if (targetId === "resume") {
        showNotice("Add your resume PDF URL in src/data/portfolioData.js.");
        return;
      }

      const section = document.getElementById(targetId);
      if (section) {
        lockActiveSection(targetId);
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [lockActiveSection, showNotice]
  );

  return (
    <div className="portfolio-journey">
      {/* Sticky S-shaped luminous energy path — the sole navigation system */}
      <EnergyPath
        activeId={activeId}
        activeIndex={activeIndex}
        sectionScrollRef={sectionScrollRef}
        onSelectMilestone={handleNavigate}
      />

      {/* Naturally scrolling seven-section portfolio content */}
      <div className="portfolio-sections-stack">
        <main>
          <Hero onNavigate={handleNavigate} />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Achievements />
          <Contact onNotify={showNotice} />
        </main>
        <Footer />
      </div>

      {notice && (
        <div className="nav-notice" role="status" aria-live="polite">
          {notice}
        </div>
      )}
    </div>
  );
}
