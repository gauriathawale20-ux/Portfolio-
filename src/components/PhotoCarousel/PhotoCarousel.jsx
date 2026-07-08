import { memo, useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useAnimation,
  useMotionValue,
  useTransform,
} from 'framer-motion'
import './PhotoCarousel.css'

const PHOTOS = [
  '/about/photo-beach.jpg',
  '/about/photo-amsterdam.jpg',
  '/about/photo-poolside.jpg',
  '/about/photo-rome.jpg',
  '/about/photo-canvas.jpg',
  '/about/photo-goa.jpg',
  '/about/photo-rome-sunset.jpg',
  '/about/photo-waterfall.jpg',
  '/about/photo-painting.jpg',
  '/about/photo-travel.jpg',
]

const transition        = { duration: 0.15, ease: [0.32, 0.72, 0, 1] }
const transitionOverlay = { duration: 0.5,  ease: [0.32, 0.72, 0, 1] }

const Cylinder = memo(({ handleClick, controls, cards, active }) => {
  const isMobile  = window.matchMedia('(max-width: 640px)').matches
  const cylinderW = isMobile ? 770 : 1260          // 30% smaller than original
  const faceCount = cards.length
  const faceWidth = cylinderW / faceCount
  const radius    = cylinderW / (2 * Math.PI)
  const rotation  = useMotionValue(0)
  const transform = useTransform(rotation, v => `rotate3d(0,1,0,${v}deg)`)

  const paused      = useRef(false)
  const resumeTimer = useRef(null)

  // Auto-rotation — runs always; pauses during drag + spring
  useEffect(() => {
    let raf, prev
    function tick(t) {
      if (!paused.current) {
        if (prev !== undefined) rotation.set(rotation.get() - (t - prev) * 0.018)
        prev = t
      } else {
        prev = undefined
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); clearTimeout(resumeTimer.current) }
  }, [])

  const pause  = ()      => { clearTimeout(resumeTimer.current); paused.current = true }
  const resume = (ms=0)  => {
    clearTimeout(resumeTimer.current)
    resumeTimer.current = setTimeout(() => { paused.current = false }, ms)
  }

  return (
    <div className="pc-stage">
      <motion.div
        drag={active ? 'x' : false}
        className="pc-cylinder"
        style={{ transform, rotateY: rotation, width: cylinderW, transformStyle: 'preserve-3d' }}
        onDragStart={() => pause()}
        onDrag={(_, info) => active && rotation.set(rotation.get() + info.offset.x * 0.05)}
        onDragEnd={(_, info) => {
          if (active) {
            controls.start({
              rotateY: rotation.get() + info.velocity.x * 0.05,
              transition: { type: 'spring', stiffness: 100, damping: 30, mass: 0.1 },
            })
          }
          resume(2000) // let spring settle before resuming
        }}
        animate={controls}
      >
        {cards.map((src, i) => (
          <motion.div
            key={src}
            className="pc-face"
            style={{
              width: faceWidth,
              transform: `rotateY(${i * (360 / faceCount)}deg) translateZ(${radius}px)`,
            }}
            onClick={() => handleClick(src)}
          >
            <motion.img
              src={src}
              alt=""
              layoutId={`photo-${src}`}
              className="pc-img"
              initial={{ filter: 'blur(4px)' }}
              animate={{ filter: 'blur(0px)' }}
              transition={transition}
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
})

export default function PhotoCarousel() {
  const [activeImg, setActiveImg] = useState(null)
  const [running,   setRunning]   = useState(true)
  const controls = useAnimation()

  const open  = src => { setActiveImg(src); setRunning(false); controls.stop() }
  const close = ()  => { setActiveImg(null); setRunning(true) }

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <motion.div layout className="pc-root">
      <AnimatePresence mode="sync">
        {activeImg && (
          <motion.div
            className="pc-overlay"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            onClick={close}
            transition={transitionOverlay}
          >
            <motion.img
              layoutId={`photo-${activeImg}`}
              src={activeImg}
              alt=""
              className="pc-overlay-img"
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            />
            <button className="pc-close" onClick={close} aria-label="Close">✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pc-track">
        <Cylinder
          handleClick={open}
          controls={controls}
          cards={PHOTOS}
          active={running}
        />
      </div>
    </motion.div>
  )
}
