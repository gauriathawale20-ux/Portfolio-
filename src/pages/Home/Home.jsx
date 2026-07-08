import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Topbar from '../../components/Topbar/Topbar'
import PhysicsStage from '../../components/PhysicsStage/PhysicsStage'
import DiveCursor from '../../components/DiveCursor/DiveCursor'
import PhotoCarousel from '../../components/PhotoCarousel/PhotoCarousel'
import Footer from '../../components/Footer/Footer'
import './Home.css'

export default function Home() {
  // Section reveal (IntersectionObserver)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Work section — clipped text slides up
    const workItems = document.querySelectorAll('.work-reveal')
    const workIo = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return
        e.target.classList.add('in-view')
        const eyebrow = e.target.closest('.work__eyebrow')
        if (eyebrow) eyebrow.classList.add('in-view')
        workIo.unobserve(e.target)
      })
    }, { threshold: 0.2 })
    workItems.forEach(el => workIo.observe(el))

    // Work intro (eyebrow + heading) — fade+slide, low threshold so clip doesn't block
    const introItems = document.querySelectorAll('.work-intro-reveal')
    const introIo = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return
        e.target.classList.add('in-view')
        introIo.unobserve(e.target)
      })
    }, { threshold: 0.05 })
    introItems.forEach(el => introIo.observe(el))

    // About section — fade + slide (threshold 0 so overflow:hidden parents don't block it)
    const aboutItems = document.querySelectorAll('.about-reveal')
    const aboutIo = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return
        e.target.classList.add('in-view')
        aboutIo.unobserve(e.target)
      })
    }, { threshold: 0.05 })
    aboutItems.forEach(el => aboutIo.observe(el))

    return () => { workIo.disconnect(); introIo.disconnect(); aboutIo.disconnect() }
  }, [])

  // Full-page scroll-jacker (desktop / fine pointer only)
  useEffect(() => {
    const reduce      = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (reduce || !finePointer) return

    const sections = Array.from(document.querySelectorAll('.hero, .work, .about'))
    if (sections.length < 2) return

    const DURATION        = 900
    const COOLDOWN        = 150
    const WHEEL_THRESHOLD = 6

    const easeInOutCubic = t =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

    document.documentElement.style.scrollSnapType = 'none'

    let current   = nearestIndex()
    let animating = false
    let lastWheel = 0

    function nearestIndex() {
      const y = window.scrollY
      let best = 0, bestD = Infinity
      sections.forEach((s, i) => {
        const d = Math.abs(s.offsetTop - y)
        if (d < bestD) { bestD = d; best = i }
      })
      return best
    }

    function tweenTo(targetY) {
      const startY = window.scrollY
      const dist   = targetY - startY
      if (Math.abs(dist) < 1) return
      const start = performance.now()
      animating = true;
      (function frame(now) {
        const p = Math.min(1, (now - start) / DURATION)
        window.scrollTo(0, startY + dist * easeInOutCubic(p))
        if (p < 1) requestAnimationFrame(frame)
        else { animating = false; lastWheel = performance.now() }
      })(start)
    }

    function go(index) {
      const next = Math.max(0, Math.min(sections.length - 1, index))
      if (next === current && Math.abs(window.scrollY - sections[next].offsetTop) < 2) return
      current = next
      tweenTo(sections[current].offsetTop)
    }

    function canScrollInside(dir) {
      const sec       = sections[current]
      const secTop    = sec.offsetTop
      const secBottom = secTop + sec.offsetHeight
      const viewTop    = window.scrollY
      const viewBottom = viewTop + window.innerHeight
      if (dir > 0) return viewBottom < secBottom - 2
      return viewTop > secTop + 2
    }

    function onWheel(e) {
      if (Math.abs(e.deltaY) < WHEEL_THRESHOLD) return
      const dir = e.deltaY > 0 ? 1 : -1
      if (canScrollInside(dir)) return
      // At scroll boundaries release native scroll (lets user reach the footer naturally)
      const clampedIdx = Math.max(0, Math.min(sections.length - 1, current + dir))
      if (clampedIdx === current) return
      e.preventDefault()
      const now  = performance.now()
      const idle = now - lastWheel
      lastWheel  = now
      if (animating || idle < COOLDOWN) return
      go(current + dir)
    }

    function onKeydown(e) {
      const tag = (document.activeElement || {}).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      let dir = 0
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') dir = 1
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') dir = -1
      else if (e.key === 'Home') { e.preventDefault(); go(0); return }
      else if (e.key === 'End')  { e.preventDefault(); go(sections.length - 1); return }
      if (!dir) return
      const clampedIdx = Math.max(0, Math.min(sections.length - 1, current + dir))
      if (clampedIdx === current) return
      e.preventDefault()
      if (animating) return
      go(current + dir)
    }

    function onAnchorClick(e) {
      const a = e.currentTarget
      const href = a.getAttribute('href')
      const targetEl = href === '#' || href === '/'
        ? sections[0]
        : document.getElementById((href.split('#')[1] || ''))
      if (!targetEl) return
      const owner = targetEl.closest('.hero, .work') || targetEl
      const idx   = sections.indexOf(owner)
      e.preventDefault()
      if (idx >= 0) go(idx)
      else tweenTo(targetEl.offsetTop)
    }

    const anchors = document.querySelectorAll('a[href^="#"], a[href="/"]')
    anchors.forEach(a => a.addEventListener('click', onAnchorClick))

    let resizeTimer
    function onResize() {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => { if (!animating) current = nearestIndex() }, 200)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeydown)
    window.addEventListener('resize', onResize)

    return () => {
      document.documentElement.style.scrollSnapType = ''
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeydown)
      window.removeEventListener('resize', onResize)
      anchors.forEach(a => a.removeEventListener('click', onAnchorClick))
    }
  }, [])

  return (
    <>
      <Topbar />
      <DiveCursor />

      <main>
        {/* ── HERO ── */}
        <section className="hero" aria-labelledby="hero-headline">
          <div className="hero__content">
            <p className="hero__greeting anim-enter">
              Hello,
              <span className="hero__avatar" aria-hidden="true">
                <img src="/avatar.jpg" alt="" />
              </span>
              I'm Gauri
            </p>

            <h1 className="hero__headline anim-enter" id="hero-headline">
              I design products that <em>feel</em> simple, even when they're not.
            </h1>

            <p className="hero__sub anim-enter">
              Currently crafting <strong>human-centred digital experiences</strong>,
              blending <strong>UX research</strong> with systems thinking to ship
              products people actually love.
            </p>
          </div>

          <PhysicsStage />
        </section>

        {/* ── WORK ── */}
        <section className="work work-panel" id="work" aria-labelledby="work-heading">
          <div className="work__inner">

            <header className="work__intro">
              <p className="work__eyebrow work-intro-reveal" id="work-heading">
                Selected work
              </p>
            </header>

            <div className="work__cards">

              {/* Card 1 */}
              <div className="work-clip">
                <Link
                  className="work-card work-reveal"
                  to="/case-study-saas"
                  aria-label="Case study: One number leaders can trust — Enterprise SaaS product design"
                >
                  <div className="work-card__thumb" aria-hidden="true">
                    <div className="work-card__thumb-inner"></div>
                    <img src="/cs1-cover.webp" alt="" className="work-card__thumb-img" />
                  </div>
                  <div className="work-card__body">
                    <span className="work-card__pill">
                      <span className="work-card__arrow" aria-hidden="true">↑</span> +200% conversion
                    </span>
                    <h3 className="work-card__title">Connecting scattered markets into a single source of value clients could use</h3>
                    <p className="work-card__subtitle">
                      A 0 to 1 hierarchy that turns scattered regional data into a single figure global teams rely on.
                    </p>
                    <p className="work-card__meta">Lead designer, directing a designer and researcher · 1 month</p>
                  </div>
                </Link>
              </div>

              {/* Card 2 */}
              <div className="work-clip">
                <Link
                  className="work-card work-reveal"
                  to="/howden"
                  aria-label="Case study: AI does the work, the broker keeps the judgment — B2B Insurance UX"
                >
                  <div className="work-card__thumb" aria-hidden="true">
                    <div className="work-card__thumb-inner"></div>
                    <img src="/cs2-cover.webp" alt="" className="work-card__thumb-img" />
                  </div>
                  <div className="work-card__body">
                    <span className="work-card__pill">
                      <span className="work-card__arrow" aria-hidden="true">↓</span> 12 days → hours
                    </span>
                    <h3 className="work-card__title">Fixing the quote workflow that ate two weeks every time</h3>
                    <p className="work-card__subtitle">
                      A days-long quote comparison, redrawn so the client can finally see the reasoning behind the advice.
                    </p>
                    <p className="work-card__meta">UX Designer and Researcher · led end to end · 1 week</p>
                  </div>
                </Link>
              </div>

            </div>
          </div>
        </section>

        {/* ── ABOUT ── */}
        <section className="about" id="about" aria-labelledby="about-heading">
          <div className="about__inner">
            <header className="about__header about-reveal">
              <p className="about__eyebrow">About me</p>
              <h2 className="about__heading" id="about-heading">
                Designing, exploring, collecting moments.
              </h2>
            </header>
            <div className="about__carousel about-reveal">
              <PhotoCarousel />
            </div>
            <div className="about__bio about-reveal">
              <p>
                I'm an end to end UX Designer and Researcher with 7 years of experience designing
                websites, SaaS platforms, mobile apps, dashboards, and design systems.
              </p>
              <p>
                I enjoy solving complex problems by understanding what makes an experience confusing
                and turning it into something intuitive, useful, and visually refined.
              </p>
              <p>
                Today, I design enterprise B2B products with complex workflows and business constraints.
                I believe internal tools deserve the same level of clarity and craftsmanship as consumer
                products.
              </p>
              <p>
                My process starts with curiosity. I ask questions, map systems, connect the dots, and
                validate ideas before turning them into solutions. Thankfully, overthinking has proven
                to be a useful skill in UX.
              </p>
              <p>
                Outside of work, you'll usually find me reading, planning my next trip, experimenting
                in the kitchen, or trying a new creative hobby.
              </p>
            </div>
          </div>
        </section>
        <Footer />
      </main>

      {/* screen-reader skill list */}
      <ul className="sr-only" aria-label="Design skills">
        {['UX Research','UI Design','Figma','Design Systems','Prototyping',
          'Interaction Design','Wireframing','Usability Testing','AI / Agentic UX','Design Strategy']
          .map(s => <li key={s}>{s}</li>)}
      </ul>
    </>
  )
}
