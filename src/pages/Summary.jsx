import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar.jsx'
import {
  circleBalance,
  circleStatus,
  totalIncome,
  totalExpenses,
  progressPct,
  money,
} from '../utils/calc.js'

const STATUS_LABEL = { active: 'Active', completed: 'Completed', over: 'Over budget' }

function AllCircles({ circles }) {
  const [expanded, setExpanded] = useState(false)
  const dragStartY = useRef(null)
  const dragging = useRef(false)

  const totalBalance = circles.reduce((sum, c) => {
    const income  = c.entries.filter(e => e.type === 'income').reduce((s,e) => s+e.amount, 0)
    const expense = c.entries.filter(e => e.type === 'expense').reduce((s,e) => s+e.amount, 0)
    return sum + c.totalBudget + income - expense
  }, 0)

  const fmt = (n) => `$${Math.abs(n).toFixed(2)}`

  const label = (c) => {
    const start = new Date(c.startDate)
    const end   = new Date(start)
    end.setDate(end.getDate() + c.days - 1)
    const mo = (d) => d.toLocaleDateString('en-US', { month: 'short' })
    const dy = (d) => d.getDate()
    return `${mo(start)} ${dy(start)} –${dy(end)}`
  }

  const circleBalance = (c) => {
    const income  = c.entries.filter(e => e.type === 'income').reduce((s,e) => s+e.amount, 0)
    const expense = c.entries.filter(e => e.type === 'expense').reduce((s,e) => s+e.amount, 0)
    return c.totalBudget + income - expense
  }

  // ── Unified pointer handlers (works for both mouse AND touch) ──
  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStartY.current = e.clientY
    dragging.current = true
  }

  const onPointerUp = (e) => {
    if (!dragging.current) return
    dragging.current = false
    const delta = dragStartY.current - e.clientY
    if (delta > 20)  setExpanded(true)
    if (delta < -20) setExpanded(false)
  }

  const onPointerCancel = () => {
    dragging.current = false
  }

  return (
    <div style={{
      background: 'rgba(237,232,222,0.55)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      border: '0.5px solid rgba(255,255,255,0.65)',
      borderRadius: '16px',
      overflow: 'hidden',
    }}>

      {/* Header — always visible */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 20px 16px',
      }}>
        <span style={{ fontSize: '15px', color: '#18231D', fontFamily: 'DM Sans' }}>
          All circles
        </span>
        <span style={{
          fontSize: '22px',
          fontFamily: 'DM Serif Display',
          color: totalBalance >= 0 ? '#3C5A3A' : '#C4A69B',
        }}>
          {totalBalance < 0 ? '−' : ''}{fmt(totalBalance)}
        </span>
      </div>

      {/* Expandable rows */}
      <div style={{
        maxHeight: expanded ? `${circles.length * 48 + 8}px` : '0px',
        overflow: 'hidden',
        transition: 'max-height 0.38s cubic-bezier(0.4,0,0.2,1)',
      }}>
        <div style={{ padding: '0 20px 4px' }}>
          {circles.map((c, i) => {
            const bal = circleBalance(c)
            return (
              <div key={c.id} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '11px 0',
                borderTop: i === 0
                  ? 'none'
                  : '0.5px solid rgba(184,171,156,0.2)',
              }}>
                <span style={{ fontSize: '13px', color: '#9A9080', fontFamily: 'DM Sans' }}>
                  {label(c)}
                </span>
                <span style={{
                  fontSize: '14px',
                  fontFamily: 'DM Sans',
                  fontWeight: 500,
                  color: bal >= 0 ? '#3C5A3A' : '#C4A69B',
                }}>
                  {bal < 0 ? '−' : ''}{fmt(bal)}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Drag handle — always pinned to bottom, pointer events only */}
      <div
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          padding: '10px 0 14px',
          display: 'flex',
          justifyContent: 'center',
          cursor: 'ns-resize',
          userSelect: 'none',
          touchAction: 'none',   // prevents browser scroll interfering
        }}
      >
        <div style={{
          width: '36px',
          height: '4px',
          borderRadius: '999px',
          background: 'rgba(184,171,156,0.45)',
        }} />
      </div>
    </div>
  )
}

export default function Summary({ store }) {
  const circles = store.circles
  const active = store.activeCircle

  if (!active) {
    return (
      <div className="page">
        <h1 className="page-title" style={{ marginBottom: 24 }}>Summary</h1>
        <div className="empty">No circles yet. Start one to see your summary.</div>
        <Link to="/setup" className="btn" style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: 8 }}>
          Start a circle
        </Link>
      </div>
    )
  }

  const aSpent = totalExpenses(active)
  const aEarned = totalIncome(active)
  const aBalance = circleBalance(active)
  const aStatus = circleStatus(active)

  return (
    <div className="page">
      <h1 className="page-title" style={{ marginBottom: 24 }}>Summary</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Active circle card */}
        <section className="card">
          <div className="summary-head">
            <span className="clabel">{active.label}</span>
            <span className={`badge ${aStatus}`}>{STATUS_LABEL[aStatus]}</span>
          </div>
          <div className="stat-grid">
            <div className="stat"><div className="k">Budget</div><div className="v">{money(active.totalBudget)}</div></div>
            <div className="stat"><div className="k">Spent</div><div className="v">{money(aSpent)}</div></div>
            <div className="stat"><div className="k">Earned</div><div className="v amber">{money(aEarned)}</div></div>
            <div className="stat"><div className="k">Balance</div><div className={`v ${aBalance >= 0 ? 'forest' : 'danger'}`}>{money(aBalance)}</div></div>
          </div>
          <ProgressBar pct={progressPct(active)} over={circleStatus(active) === 'over'} />
        </section>

        {/* All circles */}
        <AllCircles circles={circles} />
      </div>
    </div>
  )
}
