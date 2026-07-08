import { Link, useNavigate, useLocation } from 'react-router-dom'
import styles from './Topbar.module.css'

export default function Topbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'

  function handleHomeNav(e) {
    e.preventDefault()
    if (isHome) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      navigate('/')
    }
  }

  function handleWorkNav(e) {
    e.preventDefault()
    if (isHome) {
      const work = document.getElementById('work')
      if (work) work.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/#work')
    }
  }

  function handleAboutNav(e) {
    e.preventDefault()
    if (isHome) {
      const about = document.getElementById('about')
      if (about) about.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/#about')
    }
  }

  return (
    <header className={styles.topbar} role="banner">
      <div className={`col ${styles.topbar__inner}`}>

        <a href="/" onClick={handleHomeNav} className={styles.topbar__monogram} aria-label="Home">
          G
        </a>

        <nav aria-label="Main navigation">
          <ul className={styles.topbar__nav}>
            <li>
              <a href="/#work" onClick={handleWorkNav}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 7h18M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2M3 7v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7M8 5V3m8 2V3"/>
                </svg>
                Work
              </a>
            </li>
            <li>
              <a href="#about" onClick={handleAboutNav}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>
                </svg>
                About
              </a>
            </li>
            <li>
              <a href="https://drive.google.com/file/d/1LOfpo5MTQ1HEn2jv1hC-UU8CstXlWSOH/view?usp=sharing" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
                </svg>
                CV
              </a>
            </li>
          </ul>
        </nav>

        <a href="mailto:gauriathawale20@gmail.com" className={styles.topbar__cta} aria-label="Send email">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="4" width="20" height="16" rx="2"/>
            <path d="m2 7 10 7 10-7"/>
          </svg>
        </a>

      </div>
    </header>
  )
}
