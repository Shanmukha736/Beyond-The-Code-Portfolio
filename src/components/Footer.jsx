export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">Beyond The Code.</div>
        <div className="site-footer__copy">
          © {year} · Built with precision &amp; restraint.
        </div>
      </div>
    </footer>
  );
}
