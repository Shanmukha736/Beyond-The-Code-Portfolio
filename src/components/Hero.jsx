import { heroContent, portfolioLinks } from "../data/portfolioData";

function ArrowRightIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 10H16.5M11.5 5L16.5 10L11.5 15"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowDownIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 3.5V16.5M5.5 12L10 16.5L14.5 12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Hero({ onNavigate }) {
  const handleStartJourney = () => {
    onNavigate?.("projects");
  };

  const handleResume = (event) => {
    if (!portfolioLinks.resume) {
      event.preventDefault();
      onNavigate?.("resume");
    }
  };

  return (
    <section id="home" className="hero" aria-label="Beyond The Code introduction">
      <div className="hero__atmosphere" aria-hidden="true" />
      <div className="hero__identity reveal-hero-1">
  <span className="hero__identity-name">
    SALAGRAMA SHANMUKHA
    <br />
    CHINTAMANI SHARMA
  </span>

</div>

      <div className="hero__content">
        <div className="hero__badge reveal-hero-1">{heroContent.badge}</div>

        <h1 className="hero__title reveal-hero-2">
          <span>{heroContent.titleLines[0]}</span>
          <span>{heroContent.titleLines[1]}</span>
        </h1>

        <div className="hero__rule reveal-hero-rule" aria-hidden="true" />

        <p className="hero__subtitle reveal-hero-3">{heroContent.subtitle}</p>

        <div className="hero__actions reveal-hero-4">
          <button
            type="button"
            className="btn-hero btn-hero--primary"
            onClick={handleStartJourney}
          >
            <span>{heroContent.primaryCta}</span>
            <ArrowRightIcon />
          </button>

          <a
            href={portfolioLinks.resume || "#resume"}
            className="btn-hero btn-hero--secondary"
            download={Boolean(portfolioLinks.resume) || undefined}
            onClick={handleResume}
          >
            <span>{heroContent.secondaryCta}</span>
            <ArrowDownIcon />
          </a>
        </div>
      </div>
    </section>
  );
}
