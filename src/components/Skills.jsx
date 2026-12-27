import { skills } from "../data/portfolioData";
import { Reveal } from "./Reveal";
import { ContentCarousel } from "./ContentCarousel";

export function Skills() {
  return <section id="skills" className="portfolio-section" aria-labelledby="skills-heading"><div className="portfolio-section__inner">
    <Reveal className="section-header"><div className="section-eyebrow">03 / 07</div><h2 id="skills-heading" className="section-heading">The Craft</h2><div className="section-rule" aria-hidden="true" /></Reveal>
    <ContentCarousel items={skills} label="skill category" renderItem={(group) => <article className="liquid-glass-card skills-showcase"><div className="liquid-glass-card__shine" aria-hidden="true"/><div className="skills-showcase__icon">{group.icon}</div><div className="project-showcase__meta">CAPABILITY / TOOLSET</div><h3>{group.title}</h3><div className="skills-showcase__items">{group.items.map(item => <span key={item}>{item}</span>)}</div><p className="skills-showcase__hint">A focused collection of tools and concepts I use to build reliable digital experiences.</p></article>} />
  </div></section>;
}
