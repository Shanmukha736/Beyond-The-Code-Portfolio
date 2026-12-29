import { Reveal } from "./Reveal";
import { ContentCarousel } from "./ContentCarousel";

const aboutPanels = [
  {
    eyebrow: "THE PERSON",
    title: "Curiosity into capability.",
    body: "Computer Science and Engineering undergraduate at KL University, Vijayawada.",
    detail: "Interested in backend engineering, full-stack development and applying AI/ML to practical problems. I enjoy building reliable software and solving engineering challenges.",
  },
  {
    eyebrow: "EDUCATION",
    title: "A foundation in engineering.",
    body: "B.Tech in Computer Science and Engineering",
    detail: "KL University, Vijayawada · 2024–2028 · CGPA: 9.42",
  },
  {
    eyebrow: "CURRENT FOCUS",
    title: "Building with intent.",
    body: "Backend Systems · Full-Stack Development · AI/ML",
    detail: "Working with Java, Python, JavaScript, Spring Boot, React, FastAPI and relational databases.",
  },
];

export function About() {
  return (
    <section id="about" className="portfolio-section" aria-labelledby="about-heading">
      <div className="portfolio-section__inner">
        <Reveal className="section-header">
          <h2 id="about-heading" className="section-heading">About Me</h2>
          <div className="section-rule" aria-hidden="true" />
        </Reveal>
        <ContentCarousel
          section="about"
          items={aboutPanels}
          label="about panel"
          renderItem={(panel, idx) => (
            <article className="liquid-glass-card about-showcase">
              <div className="liquid-glass-card__shine" aria-hidden="true" />
              <div className="project-showcase__meta">{panel.eyebrow} / 0{idx + 1}</div>
              <h3>{panel.title}</h3>
              <p>{panel.body}</p>
              <div className="about-showcase__detail">{panel.detail}</div>
              <div className="about-showcase__orb" aria-hidden="true" />
            </article>
          )}
        />
      </div>
    </section>
  );
}
