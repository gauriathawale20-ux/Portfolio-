import { useEffect, useRef } from 'react'
import './DiveCursor.css'

export default function DiveCursor() {
  const cursorRef = useRef(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (!finePointer) return

    const cursor = cursorRef.current
    if (!cursor) return

    document.body.classList.add('dive-on')

    let targetX = 0, targetY = 0, curX = 0, curY = 0
    let scaleTarget = 0.4, scaleCur = 0.4
    let raf = 0, active = false
    const attached = new WeakSet()

    function loop() {
      curX     += (targetX      - curX)     * 0.28
      curY     += (targetY      - curY)     * 0.28
      scaleCur += (scaleTarget  - scaleCur) * 0.16
      cursor.style.transform =
        `translate(calc(${curX}px - 50%), calc(${curY}px - 50%)) scale(${scaleCur.toFixed(4)})`
      const still = Math.abs(targetX - curX) < 0.1 && Math.abs(targetY - curY) < 0.1
                 && Math.abs(scaleTarget - scaleCur) < 0.002
      raf = (still && !active) ? 0 : requestAnimationFrame(loop)
    }

    function onMove(e) {
      targetX = e.clientX
      targetY = e.clientY
      if (!raf) raf = requestAnimationFrame(loop)
    }

    function attachCard(card) {
      if (attached.has(card)) return
      attached.add(card)
      card.addEventListener('pointerenter', e => {
        active = true
        scaleTarget = 1
        curX = targetX = e.clientX
        curY = targetY = e.clientY
        cursor.classList.add('is-visible')
        if (!raf) raf = requestAnimationFrame(loop)
      })
      card.addEventListener('pointerleave', () => {
        active = false
        scaleTarget = 0.4
        cursor.classList.remove('is-visible')
      })
    }

    window.addEventListener('pointermove', onMove, { passive: true })

    // Observe DOM for work cards (they may not exist at mount time)
    const mo = new MutationObserver(() => {
      document.querySelectorAll('.work-card').forEach(attachCard)
    })
    mo.observe(document.body, { childList: true, subtree: true })
    document.querySelectorAll('.work-card').forEach(attachCard)

    return () => {
      document.body.classList.remove('dive-on')
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
      mo.disconnect()
    }
  }, [])

  return (
    <div className="dive-cursor" aria-hidden="true" ref={cursorRef}>
      Dive deep <span className="dive-cursor__arrow">↧</span>
    </div>
  )
}
