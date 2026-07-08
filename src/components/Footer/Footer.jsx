import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer" id="contact" aria-label="Contact">
      <div className="footer__top">
        <div className="footer__connect">
          <span className="footer__quote" aria-hidden="true">&ldquo;</span>
          <p className="footer__tagline">Let's connect.</p>
          <p className="footer__sub">I'm always down for a chat.</p>
        </div>
        <div className="footer__links">
          <a
            href="mailto:gauriathawale20@gmail.com"
            className="footer__link"
            aria-label="Send email"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m2 7 10 7 10-7"/>
            </svg>
          </a>
          <a
            href="https://drive.google.com/file/d/1LOfpo5MTQ1HEn2jv1hC-UU8CstXlWSOH/view?usp=sharing"
            className="footer__link"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Download CV"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
            </svg>
          </a>
          <a
            href="https://www.linkedin.com/in/gauri-athawale-663868216/"
            className="footer__link"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
              <rect x="2" y="9" width="4" height="12"/>
              <circle cx="4" cy="4" r="2"/>
            </svg>
          </a>
        </div>
      </div>

      <p className="footer__name" aria-hidden="true">Gauri Athawale</p>

      <div className="footer__bottom">
        <p className="footer__copy">© 2026 Gauri Athawale</p>
        <p className="footer__made">Built with love</p>
      </div>
    </footer>
  )
}
