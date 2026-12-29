import { portfolioLinks } from "../data/portfolioData";
import { Reveal } from "./Reveal";

export function Contact({ onNotify }) {
  const handleConnectClick = (event) => {
    if (!portfolioLinks.email) {
      event.preventDefault();
      onNotify?.("Add your email address in src/data/portfolioData.js to enable direct contact.");
    }
  };

  return (
    <section
      id="contact"
      className="portfolio-section contact-section"
      aria-labelledby="contact-heading"
    >
      <div className="portfolio-section__inner">
        <Reveal className="contact-arc" aria-hidden="true">
          <svg viewBox="0 0 900 70" preserveAspectRatio="none">
            <defs>
              <linearGradient id="contactArcGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.75)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
              <filter id="arcGlow" x="-10%" y="-80%" width="120%" height="260%">
                <feGaussianBlur stdDeviation="5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M 20 56 Q 450 -10 880 56"
              fill="none"
              stroke="url(#contactArcGrad)"
              strokeWidth="1.6"
              filter="url(#arcGlow)"
            />
            <circle cx="450" cy="23" r="4" fill="#ffffff" filter="url(#arcGlow)" />
          </svg>
        </Reveal>

        <Reveal className="section-header">
          
          <h2 id="contact-heading" className="section-heading">
            Let&apos;s Connect
          </h2>
          <div className="section-rule" aria-hidden="true" />
        </Reveal>

        <Reveal delay={90} className="liquid-glass-card contact-glass-card">
          <div className="liquid-glass-card__shine" aria-hidden="true" />
          <p className="contact-lead">
            Every pathway leads to the next conversation. Whether it&apos;s a
            backend engineering opportunity, collaboration on a digital product,
            or a shared curiosity for technology, I&apos;d love to hear from you.
          </p>

          <a
            href={portfolioLinks.email ? `mailto:${portfolioLinks.email}` : "#contact"}
            className="btn-hero btn-hero--primary"
            onClick={handleConnectClick}
          >
            <span>Start a Conversation</span>
            <span aria-hidden="true">→</span>
          </a>

          <div className="contact-links">
            <div className="contact-link-item">
              <span className="contact-link-label">Email</span>
              {portfolioLinks.email ? (
                <a href={`mailto:${portfolioLinks.email}`} className="editorial-link">
                  {portfolioLinks.email}
                </a>
              ) : (
                <span className="editorial-link is-placeholder">
                  Add email in portfolioData.js
                </span>
              )}
            </div>

            <div className="contact-link-item">
              <span className="contact-link-label">GitHub</span>
              {portfolioLinks.github ? (
                <a
                  href={portfolioLinks.github}
                  className="editorial-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  View Profile ↗
                </a>
              ) : (
                <span className="editorial-link is-placeholder">
                  Add GitHub URL
                </span>
              )}
            </div>

            <div className="contact-link-item">
              <span className="contact-link-label">LinkedIn</span>
              {portfolioLinks.linkedin ? (
                <a
                  href={portfolioLinks.linkedin}
                  className="editorial-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  Connect ↗
                </a>
              ) : (
                <span className="editorial-link is-placeholder">
                  Add LinkedIn URL
                </span>
              )}
            </div>
          </div>

          <div className="contact-links">
            <div className="contact-link-item">
              <span className="contact-link-label">CodeChef</span>
              <a href={portfolioLinks.codechef} className="editorial-link" target="_blank" rel="noreferrer">
                3-Star · Rating 1638 ↗
              </a>
            </div>
            <div className="contact-link-item">
              <span className="contact-link-label">LeetCode</span>
              <a href={portfolioLinks.leetcode} className="editorial-link" target="_blank" rel="noreferrer">
                View Profile ↗
              </a>
            </div>
            <div className="contact-link-item">
              <span className="contact-link-label">HackerRank</span>
              <a href={portfolioLinks.hackerrank} className="editorial-link" target="_blank" rel="noreferrer">
                View Profile ↗
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
