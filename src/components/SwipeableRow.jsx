import { useState, useRef } from 'react'

export default function SwipeableRow({ children, onEdit, onDelete, onTap }) {
  const [offset, setOffset] = useState(0)   // current translateX
  const startX = useRef(0)
  const startOffset = useRef(0)
  const dragging = useRef(false)
  const REVEAL = 140  // px revealed when open (two 60px buttons + gaps)

  const onPointerDown = (e) => {
    dragging.current = true
    startX.current = e.clientX
    startOffset.current = offset
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    if (!dragging.current) return
    const delta = e.clientX - startX.current
    let next = startOffset.current + delta
    next = Math.max(-REVEAL, Math.min(0, next)) // clamp between -REVEAL and 0
    setOffset(next)
  }

  const onPointerUp = () => {
    dragging.current = false
    const moved = Math.abs(offset - startOffset.current)
    if (moved < 5) {
      // No drag → treat as a tap
      if (startOffset.current === 0) {
        onTap && onTap()      // closed row tapped → toggle expand
      } else {
        setOffset(0)          // open row tapped → close
      }
    } else {
      // Snap open or closed based on drag distance
      setOffset(offset < -REVEAL / 2 ? -REVEAL : 0)
    }
  }

  return (
    <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden' }}>
      {/* Action buttons behind — hidden when closed so they don't bleed through */}
      <div style={{
        position: 'absolute', top: 0, right: 0, height: '100%',
        display: 'flex', alignItems: 'stretch', gap: '8px',
        padding: '0 0 0 8px',
        opacity: offset < 0 ? 1 : 0,
        transition: 'opacity 0.2s',
      }}>
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(); setOffset(0) }}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            width: '60px', border: 'none', borderRadius: '14px',
            background: 'rgba(60,90,58,0.12)', color: '#3C5A3A',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M12 2.5l3.5 3.5L6 15.5H2.5V12L12 2.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
          </svg>
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); setOffset(0) }}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            width: '60px', border: 'none', borderRadius: '14px',
            background: 'rgba(196,166,155,0.25)', color: '#B5564A',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M3 4.5h12M6.5 4.5V3h5v1.5M4.5 4.5l.6 10.5h7.8l.6-10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {/* Card content — slides over the buttons */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{
          position: 'relative',
          transform: `translateX(${offset}px)`,
          transition: dragging.current ? 'none' : 'transform 0.28s cubic-bezier(0.4,0,0.2,1)',
          touchAction: 'pan-y',
        }}
      >
        {children}
      </div>
    </div>
  )
}
