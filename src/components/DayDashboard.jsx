import { useEffect, useRef, useState } from 'react'
import { todayKey, parseDateKey, toDateKey } from '../utils/calc.js'

export default function DayDashboard({ circle, onAddEntry, onDeleteEntry }) {
  const scrollRef = useRef(null)

  // Local-date math (entries are stored with local YYYY-MM-DD keys)
  const today = parseDateKey(todayKey())
  const start = parseDateKey(circle.startDate)
  const daysSinceStart = Math.floor((today - start) / 86400000)
  const dayCount = Math.min(daysSinceStart + 1, circle.days)

  // Cards are laid out oldest → today; today is the rightmost card.
  // activeDay is the DOM index (0 = leftmost/oldest, dayCount-1 = today).
  const [activeDay, setActiveDay] = useState(dayCount - 1)

  // Start on the rightmost card (today) so it's the first thing shown.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollLeft = el.scrollWidth
    setActiveDay(dayCount - 1)
  }, [dayCount])

  const dailyBudget = circle.totalBudget / circle.days

  const getDayData = (offset) => {
    const d = new Date(today)
    d.setDate(d.getDate() - offset)
    const dateStr = toDateKey(d)
    const entries = circle.entries.filter(e => e.date === dateStr)
    const spent = entries.filter(e => e.type === 'expense')
      .reduce((s, e) => s + e.amount, 0)
    const pct = Math.min((spent / dailyBudget) * 100, 999)
    return { date: d, dateStr, entries, spent, pct }
  }

  const dayLabel = (offset, date) => {
    if (offset === 0) return 'TODAY'
    if (offset === 1) return 'YESTERDAY'
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()
  }

  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const idx = Math.round(el.scrollLeft / el.clientWidth)
    setActiveDay(idx)
  }

  return (
    <div>
      <div
        ref={scrollRef}
        onScroll={onScroll}
        style={{
          display: 'flex',
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          gap: '12px',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
      {Array.from({ length: dayCount }).map((_, i) => {
        const offset = dayCount - 1 - i // leftmost = oldest, rightmost = today
        const { date, dateStr, entries, spent, pct } = getDayData(offset)
        const isToday = offset === 0
        return (
          <div key={offset} style={{
            position: 'relative',
            flex: '0 0 100%',
            scrollSnapAlign: 'start',
            background: 'rgba(237,232,222,0.55)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '0.5px solid rgba(255,255,255,0.65)',
            borderRadius: '16px',
            padding: '20px',
            boxSizing: 'border-box',
          }}>
            {dayCount > 1 && offset === 0 && (
              <div style={{
                position: 'absolute',
                left: '8px',
                bottom: '16px',
                opacity: 0.35,
                animation: 'pulseHint 2s ease-in-out infinite',
                pointerEvents: 'none',
              }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M10 3L5 8l5 5" stroke="#3C5A3A" strokeWidth="1.5"
                    strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', letterSpacing: '0.08em', color: isToday ? '#18231D' : '#B8AB9C', fontFamily: 'DM Sans', fontWeight: 500 }}>
                {dayLabel(offset, date)}
              </span>
            </div>

            <div style={{ fontSize: '40px', fontFamily: 'DM Serif Display', color: '#18231D', textAlign: 'right' }}>
              ${spent.toFixed(2)}
            </div>
            <div style={{ fontSize: '13px', color: '#9A9080', fontFamily: 'DM Sans', textAlign: 'right', marginBottom: '12px' }}>
              {pct.toFixed(0)}% used {isToday ? 'today' : ''}
            </div>

            <div style={{ height: '4px', borderRadius: '999px', background: 'rgba(184,171,156,0.3)', overflow: 'hidden', marginBottom: '16px' }}>
              <div style={{
                height: '100%', width: `${Math.min(pct, 100)}%`,
                background: pct > 100 ? '#C4A69B' : '#DA8E36',
                borderRadius: '999px',
              }} />
            </div>

            <DayInput onAdd={(type, amount) => onAddEntry(dateStr, type, amount)} />

            <div style={{ fontSize: '11px', letterSpacing: '0.08em', color: '#B8AB9C', fontFamily: 'DM Sans', textAlign: 'right', margin: '16px 0 8px' }}>
              {isToday ? "TODAY'S LOG" : (offset === 1 ? "YESTERDAY'S LOG" : `${dayLabel(offset, date)} LOG`)}
            </div>

            {entries.length === 0 ? (
              <div style={{ fontSize: '13px', color: '#B8AB9C', fontFamily: 'DM Sans', textAlign: 'center', padding: '8px 0' }}>
                Nothing logged
              </div>
            ) : entries.map(e => (
              <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0' }}>
                <span style={{ fontSize: '13px', color: '#9A9080', fontFamily: 'DM Sans' }}>
                  {new Date(e.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px', fontFamily: 'DM Sans', fontWeight: 500, color: e.type === 'income' ? '#DA8E36' : '#18231D' }}>
                    {e.type === 'income' ? '+' : ''}${e.amount.toFixed(2)}
                  </span>
                  <svg onClick={() => onDeleteEntry(e.id)} width="15" height="15" viewBox="0 0 16 16" fill="none" style={{ cursor: 'pointer' }}>
                    <path d="M3 4h10M6 4V2.5h4V4M4 4l.5 9.5h7L12 4" stroke="#B8AB9C" strokeWidth="1.2" strokeLinecap="round"/>
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )
      })}
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '6px',
        marginTop: '12px',
      }}>
        {Array.from({ length: dayCount }).map((_, i) => (
          <div key={i} style={{
            width: activeDay === i ? '18px' : '6px',
            height: '6px',
            borderRadius: '999px',
            background: activeDay === i ? '#3C5A3A' : 'rgba(184,171,156,0.4)',
            transition: 'width 0.25s ease, background 0.25s ease',
          }} />
        ))}
      </div>
    </div>
  )
}

function DayInput({ onAdd }) {
  const [amount, setAmount] = useState('')

  const handleAdd = () => {
    const val = parseFloat(amount)
    if (!val || val <= 0) return
    onAdd('expense', val)
    setAmount('')
  }

  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      <input
        type="number"
        value={amount}
        onChange={e => setAmount(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
        placeholder="0.00"
        style={{
          flex: 1, padding: '12px 14px', fontSize: '15px', fontFamily: 'DM Sans',
          background: 'rgba(255,255,255,0.45)', border: '0.5px solid rgba(255,255,255,0.6)',
          borderRadius: '12px', outline: 'none', color: '#18231D', minWidth: 0,
        }}
      />
      <button onClick={handleAdd} style={{
        padding: '12px 20px', background: '#3C5A3A', color: '#F8F4ED',
        border: 'none', borderRadius: '12px', fontFamily: 'DM Sans',
        fontWeight: 500, fontSize: '14px', cursor: 'pointer',
      }}>
        Add
      </button>
    </div>
  )
}
