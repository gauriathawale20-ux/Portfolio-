import { useEffect, useRef } from 'react'
import './PhysicsStage.css'

const SKILLS = [
  'UX Research','UI Design','Figma','Design Systems','Prototyping',
  'Interaction Design','Wireframing','Usability Testing','AI / Agentic UX','Design Strategy',
]
const ICONS = [
  { icon: '★', variant: 'skill-block--c' },
  { icon: '↗', variant: 'skill-block--g' },
  { icon: '⊕', variant: 'skill-block--j' },
  { icon: '↺', variant: 'skill-block--i' },
  { icon: '✦', variant: 'skill-block--a' },
]
const VARIANTS = [
  'skill-block--a','skill-block--b','skill-block--c','skill-block--d','skill-block--e',
  'skill-block--f','skill-block--g','skill-block--h','skill-block--i','skill-block--j',
]
const DROP_STAGGER = 120
const BLOCK_H      = 46
const WALL_T       = 50

export default function PhysicsStage() {
  const stageRef     = useRef(null)
  const containerRef = useRef(null)
  const stateRef     = useRef({})

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const stage     = stageRef.current
    const container = containerRef.current
    if (!stage || !container) return

    // Reduced motion: static pills
    if (prefersReduced) {
      container.remove()
      const wrap = document.createElement('div')
      wrap.className = 'hero__skills-static'
      wrap.setAttribute('aria-hidden', 'true')
      SKILLS.forEach((label, i) => {
        const el = document.createElement('span')
        el.className = `skill-block ${VARIANTS[i % VARIANTS.length]}`
        el.textContent = label
        wrap.appendChild(el)
      })
      ICONS.forEach(({ icon, variant }) => {
        const el = document.createElement('span')
        el.className = `skill-block skill-block--icon ${variant}`
        el.textContent = icon
        wrap.appendChild(el)
      })
      stage.appendChild(wrap)
      return
    }

    const Matter = window.Matter
    if (!Matter) return
    const { Engine, Runner, Bodies, Body, World, MouseConstraint, Mouse } = Matter

    let engine, world, runner, domBlocks = [], matterBodies = [], mc, animFrame

    function getDims() {
      const r = stage.getBoundingClientRect()
      return { w: r.width, h: r.height }
    }

    function makeBlockEl(label, idx) {
      const el = document.createElement('span')
      el.className = `skill-block ${VARIANTS[idx % VARIANTS.length]}`
      el.appendChild(document.createTextNode(label))
      el.style.visibility = 'hidden'
      el.style.position   = 'fixed'
      document.body.appendChild(el)
      const w = el.offsetWidth
      const h = el.offsetHeight || BLOCK_H
      document.body.removeChild(el)
      el.style.visibility = ''
      el.style.position   = 'absolute'
      el.style.opacity    = '0'
      container.appendChild(el)
      return { el, w, h }
    }

    function buildWalls(w, h) {
      const t = WALL_T
      const o = { isStatic: true, friction: 0.9, restitution: 0.05 }
      return [
        Bodies.rectangle(w / 2,     h + t / 2,  w + t * 2, t, o),
        Bodies.rectangle(-t / 2,    h / 2,       t, h * 2,  o),
        Bodies.rectangle(w + t / 2, h / 2,       t, h * 2,  o),
      ]
    }

    function dropBlock(idx) {
      const { el, w, h } = domBlocks[idx]
      const dims   = getDims()
      const margin = w / 2 + 8
      const x = margin + Math.random() * (dims.w - margin * 2)
      const body = Bodies.rectangle(x, h / 2, w, h, {
        restitution: 0.45, friction: 0.6, frictionAir: 0.015, density: 0.002,
        chamfer: { radius: Math.min(h / 2 - 2, 22) },
      })
      Body.setAngle(body, (Math.random() - .5) * 0.5)
      matterBodies[idx] = body
      World.add(world, body)
      el.style.opacity = '1'
    }

    function syncFrames() {
      domBlocks.forEach(({ el }, i) => {
        const b = matterBodies[i]
        if (!b) return
        const { x, y } = b.position
        const w = el.offsetWidth, h = el.offsetHeight
        el.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${b.angle}rad)`
      })
      animFrame = requestAnimationFrame(syncFrames)
    }

    function buildWorld() {
      if (runner)    Runner.stop(runner)
      if (engine)  { World.clear(world); Engine.clear(engine) }
      if (animFrame) cancelAnimationFrame(animFrame)
      container.innerHTML = ''
      domBlocks    = []
      matterBodies = []

      const dims = getDims()
      engine = Engine.create({ gravity: { y: 1.4 } })
      world  = engine.world
      runner = Runner.create()
      World.add(world, buildWalls(dims.w, dims.h))

      SKILLS.forEach((label, i) => { domBlocks.push(makeBlockEl(label, i)) })

      ICONS.forEach(({ icon, variant }) => {
        const el = document.createElement('span')
        el.className = `skill-block skill-block--icon ${variant}`
        el.textContent = icon
        el.style.visibility = 'hidden'; el.style.position = 'fixed'
        document.body.appendChild(el)
        document.body.removeChild(el)
        el.style.visibility = ''; el.style.position = 'absolute'; el.style.opacity = '0'
        container.appendChild(el)
        domBlocks.push({ el, w: 56, h: 56 })
      })

      const total = SKILLS.length + ICONS.length
      for (let i = 0; i < total; i++) {
        setTimeout(() => dropBlock(i), i * DROP_STAGGER)
      }

      const mouse = Mouse.create(stage)
      mouse.element = stage
      mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18, render: { visible: false } } })
      World.add(world, mc)

      stage.addEventListener('touchstart', e => {
        const t = e.touches[0], r = stage.getBoundingClientRect()
        mouse.position.x = t.clientX - r.left
        mouse.position.y = t.clientY - r.top
        mouse.button = 0
      }, { passive: true })
      stage.addEventListener('touchmove', e => {
        const t = e.touches[0], r = stage.getBoundingClientRect()
        mouse.position.x = t.clientX - r.left
        mouse.position.y = t.clientY - r.top
      }, { passive: true })
      stage.addEventListener('touchend', () => { mouse.button = -1 }, { passive: true })

      Runner.run(runner, engine)
      syncFrames()
    }

    stateRef.current = { engine, world, runner, animFrame, buildWorld }

    // Pause/resume on hero visibility
    const heroEl = stage.closest('.hero')
    const ioHero = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const { runner: r, engine: eng } = stateRef.current
        if (!r) return
        if (e.isIntersecting) {
          Runner.run(r, eng)
          if (!stateRef.current.animFrame) syncFrames()
        } else {
          Runner.stop(r)
          cancelAnimationFrame(stateRef.current.animFrame)
          stateRef.current.animFrame = 0
        }
      })
    }, { threshold: 0.05 })
    if (heroEl) ioHero.observe(heroEl)

    let resizeTimer
    function onResize() {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(buildWorld, 280)
    }
    window.addEventListener('resize', onResize)

    if (document.readyState === 'complete') buildWorld()
    else window.addEventListener('load', buildWorld)

    // Store refs for cleanup
    stateRef.current = { get engine() { return engine }, get world() { return world },
                         get runner() { return runner }, get animFrame() { return animFrame } }

    return () => {
      if (runner)    Runner.stop(runner)
      if (engine)  { World.clear(world); Engine.clear(engine) }
      if (animFrame) cancelAnimationFrame(animFrame)
      ioHero.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div className="hero__physics-stage anim-enter" id="physicsStage" ref={stageRef}>
      <div id="physicsContainer" aria-hidden="true" ref={containerRef}></div>
    </div>
  )
}
