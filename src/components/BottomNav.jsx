import { useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

const TABS = [
  {
    path: '/',
    icon: (active) => (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M3 9.5L10 3L17 9.5V17H13V13H7V17H3V9.5Z"
          stroke={active ? '#3C5A3A' : '#C4BAB0'}
          strokeWidth="1.4" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    path: '/setup',
    icon: (active) => (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="7" stroke={active ? '#3C5A3A' : '#C4BAB0'} strokeWidth="1.4"/>
        <path d="M10 7v6M7 10h6" stroke={active ? '#3C5A3A' : '#C4BAB0'}
          strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    path: '/summary',
    icon: (active) => (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M3 15V11M7 15V8M11 15V10M15 15V5"
          stroke={active ? '#3C5A3A' : '#C4BAB0'}
          strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ),
  },
]

export default function BottomNav() {
  const location  = useLocation()
  const navigate  = useNavigate()
  const itemRefs  = useRef([])
  const navRef    = useRef(null)
  const [pill, setPill] = useState({ left: 0, width: 0 })
  const [ready, setReady] = useState(false)

  const activeIndex = (() => {
    if (location.pathname === '/summary') return 2
    if (location.pathname === '/setup')   return 1
    return 0
  })()

  useEffect(() => {
    const measure = () => {
      const nav = navRef.current
      const el  = itemRefs.current[activeIndex]
      if (!nav || !el) return
      const nr = nav.getBoundingClientRect()
      const er = el.getBoundingClientRect()
      setPill({ left: er.left - nr.left, width: er.width })
      setReady(true)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [activeIndex])

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: 'calc(100% - 48px)',
      maxWidth: '342px',
      zIndex: 100,
    }}>
      {/* Outer glass pill container */}
      <div
        ref={navRef}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px',
          height: '52px',
          borderRadius: '999px',
          background: 'rgba(240, 236, 228, 0.65)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '0.5px solid rgba(255,255,255,0.75)',
          boxShadow: '0 4px 20px rgba(24,35,29,0.10), inset 0 1px 0 rgba(255,255,255,0.55)',
        }}
      >
        {/* Sliding active pill */}
        {ready && (
          <div style={{
            position: 'absolute',
            top: '6px',
            left: `${pill.left}px`,
            width: `${pill.width}px`,
            height: 'calc(100% - 12px)',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.88)',
            boxShadow: '0 1px 6px rgba(24,35,29,0.10), inset 0 0.5px 0 rgba(255,255,255,1)',
            transition: 'left 0.35s cubic-bezier(0.34,1.2,0.64,1), width 0.35s cubic-bezier(0.34,1.2,0.64,1)',
            pointerEvents: 'none',
          }} />
        )}

        {/* Tab items */}
        {TABS.map((tab, i) => (
          <div
            key={tab.path}
            ref={el => itemRefs.current[i] = el}
            onClick={() => navigate(tab.path)}
            style={{
              position: 'relative',
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '40px',
              borderRadius: '999px',
              cursor: 'pointer',
              WebkitTapHighlightColor: 'transparent',
              userSelect: 'none',
              zIndex: 1,
            }}
          >
            {tab.icon(activeIndex === i)}
          </div>
        ))}
      </div>
    </div>
  )
}
