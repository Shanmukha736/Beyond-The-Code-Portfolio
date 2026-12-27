import { achievements } from "../data/portfolioData";
import { Reveal } from "./Reveal";
import { ContentCarousel } from "./ContentCarousel";

export function Achievements() {
  return <section id="achievements" className="portfolio-section" aria-labelledby="achievements-heading"><div className="portfolio-section__inner">
    <Reveal className="section-header"><div className="section-eyebrow">06 / 07</div><h2 id="achievements-heading" className="section-heading">Milestones &amp; Recognition</h2><div className="section-rule" aria-hidden="true"/></Reveal>
    <ContentCarousel items={achievements} label="achievement" renderItem={(item, idx, preview) => <article className={`liquid-glass-card achievement-showcase ${preview ? "is-preview" : ""}`}><div className="liquid-glass-card__shine" aria-hidden="true"/><div className="achievement-showcase__seal">✧</div><div className="project-showcase__meta">RECOGNITION / {String(idx + 1).padStart(2,"0")}</div><h3>{item.title}</h3><p>{item.organization}</p><span className="achievement-showcase__date">{item.date}</span></article>} />
  </div></section>;
}
