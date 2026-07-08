import { Link } from 'react-router-dom'
import './CaseStudyNav.css'

export default function CaseStudyNav({ to, label, title }) {
  return (
    <div className="cs-nav">
      <div className="cs-nav__inner">
        <p className="cs-nav__eyebrow">{label}</p>
        <h3 className="cs-nav__title">{title}</h3>
        <Link to={to} className="cs-nav__link">
          View case study
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </Link>
      </div>
    </div>
  )
}
