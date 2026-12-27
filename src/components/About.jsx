import { Reveal } from "./Reveal";
import { ContentCarousel } from "./ContentCarousel";

const aboutPanels = [
  { eyebrow: "THE PERSON", title: "Curiosity into capability.", body: "Computer Science undergraduate focused on crafting resilient backend systems and thoughtful digital experiences.", detail: "I enjoy turning complex engineering problems into clean, maintainable software — from structured APIs and relational data models to algorithmic problem solving." },
  { eyebrow: "EDUCATION", title: "A foundation in engineering.", body: "B.Tech in Computer Science & Engineering", detail: "KL University, Vijayawada · 2023–2027" },
  { eyebrow: "CURRENT FOCUS", title: "Building with intent.", body: "Backend Development · System Design · Problem Solving", detail: "Outside engineering: AI/ML, Japanese language learning, gaming and digital products." },
];

export function About() {
  return <section id="about" className="portfolio-section" aria-labelledby="about-heading"><div className="portfolio-section__inner">
    <Reveal className="section-header"><div className="section-eyebrow">02 / 07</div><h2 id="about-heading" className="section-heading">About Me</h2><div className="section-rule" aria-hidden="true"/></Reveal>
    <ContentCarousel items={aboutPanels} label="about panel" renderItem={(panel, idx) => <article className="liquid-glass-card about-showcase"><div className="liquid-glass-card__shine" aria-hidden="true"/><div className="project-showcase__meta">{panel.eyebrow} / 0{idx + 1}</div><h3>{panel.title}</h3><p>{panel.body}</p><div className="about-showcase__detail">{panel.detail}</div><div className="about-showcase__orb" aria-hidden="true"/></article>} />
  </div></section>;
}
