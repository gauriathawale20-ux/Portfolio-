import { useEffect, useState, useRef } from 'react'
import Footer from '../../components/Footer/Footer'
import CaseStudyNav from '../../components/CaseStudyNav/CaseStudyNav'
import './Howden.css'

function runScripts(container) {
  // Reveal observer (ported from casestudy2 script[1])
  if (!('IntersectionObserver' in window)) {
    container.querySelectorAll('.reveal').forEach(el => el.classList.add('in'))
    return
  }
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } })
  }, { threshold: .12, rootMargin: '0px 0px -8% 0px' })
  container.querySelectorAll('.reveal').forEach(el => io.observe(el))

  // bcard accordion (script[2])
  const cards = container.querySelectorAll('.bcard')
  cards.forEach(c => {
    c.addEventListener('click', () => {
      const was = c.classList.contains('open')
      cards.forEach(x => { x.classList.remove('open'); x.setAttribute('aria-expanded', 'false') })
      if (!was) { c.classList.add('open'); c.setAttribute('aria-expanded', 'true') }
    })
  })
}

export default function Howden() {
  const [html, setHtml]       = useState('')
  const [loading, setLoading] = useState(true)
  const contentRef = useRef(null)

  useEffect(() => {
    document.documentElement.style.scrollSnapType = 'none'
    return () => { document.documentElement.style.scrollSnapType = '' }
  }, [])

  useEffect(() => {
    document.title = 'Howden Decision Intelligence Hub · From a twelve-day broking process to an agentic platform'
    fetch('/casestudy2-content.html')
      .then(r => r.text())
      .then(text => { setHtml(text); setLoading(false) })
  }, [])

  useEffect(() => {
    if (!loading && contentRef.current) {
      runScripts(contentRef.current)
      const col = contentRef.current.querySelector('.topbar .col')
      if (col && !col.querySelector('.cs-back')) {
        const brand = col.querySelector('.brand')
        if (brand) brand.remove()
        const a = document.createElement('a')
        a.href = '/'
        a.className = 'cs-back'
        a.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>Back'
        col.insertBefore(a, col.firstChild)
      }
    }
  }, [loading])

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
                    minHeight: '100dvh', fontFamily: 'var(--sans)', color: 'var(--dim)' }}>
        Loading…
      </div>
    )
  }

  return (
    <>
      <div ref={contentRef} className="cs2-page" dangerouslySetInnerHTML={{ __html: html }} />
      <CaseStudyNav
        to="/case-study-saas"
        label="Previous case study"
        title="Connecting scattered markets into a single source of value clients could use"
      />
      <Footer />
    </>
  )
}
