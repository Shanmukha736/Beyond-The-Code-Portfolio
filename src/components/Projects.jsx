import { projects } from "../data/portfolioData";
import { Reveal } from "./Reveal";
import { ContentCarousel } from "./ContentCarousel";

export function Projects() {
  return <section id="projects" className="portfolio-section" aria-labelledby="projects-heading">
    <div className="portfolio-section__inner">
      <Reveal className="section-header"><div className="section-eyebrow">04 / 07</div><h2 id="projects-heading" className="section-heading">Selected Works</h2><div className="section-rule" aria-hidden="true" /></Reveal>
      <ContentCarousel items={projects} label="project" renderItem={(project, idx, preview) => <article className={`liquid-glass-card project-showcase ${preview ? "is-preview" : ""}`}>
        <div className="liquid-glass-card__shine" aria-hidden="true" />
        <div className="project-showcase__top"><span className="project-showcase__index">{String(idx + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>{!preview && (project.github || project.live) && <a className="project-showcase__external" href={project.live || project.github} target="_blank" rel="noreferrer" aria-label="Open project">↗</a>}</div>
        <div className="project-showcase__content"><div className="project-showcase__meta">{project.category || (project.featured ? "FEATURED PROJECT" : "SELECTED PROJECT")}</div><h3>{project.title}</h3><p>{project.description}</p><div className="project-showcase__stack">{project.stack.map((tech) => <span key={tech}>{tech}</span>)}</div></div>
        {!preview && <div className="project-showcase__links">{project.github ? <a href={project.github} target="_blank" rel="noreferrer">GitHub ↗</a> : <span>GitHub link coming soon</span>}{project.live && <a href={project.live} target="_blank" rel="noreferrer">Live Demo ↗</a>}</div>}
        <div className="project-showcase__wave" aria-hidden="true"><svg viewBox="0 0 700 110" preserveAspectRatio="none"><path d="M0 76 C110 12 155 116 280 58 S475 12 700 72"/><path d="M0 94 C130 35 180 130 330 76 S510 25 700 90"/></svg></div>
      </article>} />
    </div>
  </section>;
}
