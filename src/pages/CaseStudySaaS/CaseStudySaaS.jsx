import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../../components/Footer/Footer'
import CaseStudyNav from '../../components/CaseStudyNav/CaseStudyNav'
import './CaseStudySaaS.css'

function runScripts(container) {
  // Reveal + count-up (ported from casestudy1 script[1])
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  function ease(p) { return 1 - Math.pow(1 - p, 3) }
  function countUp(el) {
    const target = +el.dataset.count, dur = 1100, t0 = performance.now()
    if (reduce) { el.textContent = target; return }
    function tick(now) {
      const p = Math.min(1, (now - t0) / dur)
      el.textContent = Math.round(target * ease(p))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  if (!('IntersectionObserver' in window)) {
    container.querySelectorAll('.reveal').forEach(el => el.classList.add('in'))
    container.querySelectorAll('.num').forEach(el => { el.textContent = el.dataset.count })
    return
  }
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } })
  }, { threshold: .12, rootMargin: '0px 0px -8% 0px' })
  container.querySelectorAll('.reveal').forEach(el => io.observe(el))

  const io2 = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { countUp(e.target); io2.unobserve(e.target) } })
  }, { threshold: .6 })
  container.querySelectorAll('.num').forEach(el => io2.observe(el))

  // bcard accordion (script[2])
  const cards = container.querySelectorAll('.bcard')
  cards.forEach(c => {
    c.addEventListener('click', () => {
      const was = c.classList.contains('open')
      cards.forEach(x => { x.classList.remove('open'); x.setAttribute('aria-expanded', 'false') })
      if (!was) { c.classList.add('open'); c.setAttribute('aria-expanded', 'true') }
    })
  })

  // Video play/pause (script[3])
  const vids = container.querySelectorAll('video')
  if (vids.length && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver(es => {
      es.forEach(e => {
        const v = e.target
        if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}) }
        else if (!v.paused) v.pause()
      })
    }, { threshold: .25 })
    vids.forEach(v => vio.observe(v))
  }
}

export default function CaseStudySaaS() {
  const [html, setHtml]   = useState('')
  const [loading, setLoading] = useState(true)
  const contentRef = useRef(null)

  useEffect(() => {
    document.documentElement.style.scrollSnapType = 'none'
    return () => { document.documentElement.style.scrollSnapType = '' }
  }, [])

  useEffect(() => {
    document.title = 'Momentum · From isolated markets to a single source of value'
    fetch('/casestudy1-content.html')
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
      <div ref={contentRef} className="cs1-page" dangerouslySetInnerHTML={{ __html: html }} />
      <CaseStudyNav
        to="/howden"
        label="Next case study"
        title="Fixing the quote workflow that ate two weeks every time"
      />
      <Footer />
    </>
  )
}
