import { experiences } from "../data/portfolioData";
import { Reveal } from "./Reveal";
import { ContentCarousel } from "./ContentCarousel";

export function Experience() {
  return <section id="experience" className="portfolio-section" aria-labelledby="experience-heading"><div className="portfolio-section__inner">
    <Reveal className="section-header"><div className="section-eyebrow">05 / 07</div><h2 id="experience-heading" className="section-heading">The Journey</h2><div className="section-rule" aria-hidden="true"/></Reveal>
    <ContentCarousel items={experiences} label="experience" renderItem={(exp, idx, preview) => <article className={`liquid-glass-card experience-showcase ${preview ? "is-preview" : ""}`}><div className="liquid-glass-card__shine" aria-hidden="true"/><div className="project-showcase__top"><span className="project-showcase__index">EXPERIENCE / {String(idx + 1).padStart(2,"0")}</span><span className="experience-showcase__date">{exp.date}</span></div><div className="project-showcase__meta">CAREER &amp; LEARNING</div><h3>{exp.role}</h3><h4>{exp.organization}</h4><p>{exp.description}</p><div className="project-showcase__stack">{exp.skills.map(skill => <span key={skill}>{skill}</span>)}</div></article>} />
  </div></section>;
}
