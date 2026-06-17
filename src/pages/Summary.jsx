import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AddButton from '../components/AddButton.jsx'
import SwipeableRow from '../components/SwipeableRow.jsx'

function circleBalance(c) {
  const income  = c.entries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0)
  const expense = c.entries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
  return c.totalBudget + income - expense
}

// Parse a YYYY-MM-DD key as a LOCAL date (avoids the UTC off-by-one)
function localDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function circleLabel(c) {
  const start = localDate(c.startDate)
  const end = new Date(start)
  end.setDate(end.getDate() + c.days - 1)
  const mo = d => d.toLocaleDateString('en-US', { month: 'short' })
  return start.getMonth() === end.getMonth()
    ? `${mo(start)} ${start.getDate()}–${end.getDate()}`
    : `${mo(start)} ${start.getDate()}–${mo(end)} ${end.getDate()}`
}

export default function Summary({ store }) {
  const navigate = useNavigate()
  const [expandedId, setExpandedId] = useState(null)
  const [visibleCount, setVisibleCount] = useState(4)

  const circles = [...(store.circles || [])].reverse() // most recent first
  const totalRemaining = circles.reduce((sum, c) => sum + circleBalance(c), 0)
  const visible = circles.slice(0, visibleCount)

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 24px' }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400, fontSize: '22px', color: '#18231D', margin: 0 }}>
          Summary
        </h1>
        <AddButton />
      </div>

      {/* Hero remaining card */}
      <div style={{
        border: '1px solid #DA8E36',
        borderRadius: '16px',
        padding: '16px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
      }}>
        <span style={{ fontSize: '38px', fontFamily: 'DM Serif Display', color: '#DA8E36' }}>
          ${totalRemaining.toFixed(2)}
        </span>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '13px', color: '#9A9080', fontFamily: 'DM Sans' }}>Still remaining</div>
          <div style={{ fontSize: '11px', color: '#B8AB9C', fontFamily: 'DM Sans' }}>since the first circle</div>
        </div>
      </div>

      <div style={{ fontSize: '13px', color: '#9A9080', fontFamily: 'DM Sans', marginBottom: '12px' }}>
        All circles
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {visible.map(c => {
          const expanded = expandedId === c.id
          const bal = circleBalance(c)
          return (
            <SwipeableRow
              key={c.id}
              onEdit={() => navigate(`/adjust?id=${c.id}`)}
              onDelete={() => store.deleteCircle(c.id)}
              onTap={() => setExpandedId(expanded ? null : c.id)}
            >
              <div
                style={{
                  background: 'rgb(237,232,222)',
                  border: '0.5px solid rgba(255,255,255,0.65)',
                  borderRadius: '16px',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '15px', color: '#18231D', fontFamily: 'DM Sans' }}>
                    {circleLabel(c)}
                  </span>
                  <span style={{
                    fontSize: '16px', fontFamily: 'DM Serif Display',
                    color: bal >= 0 ? '#3C5A3A' : '#C4A69B',
                  }}>
                    {bal < 0 ? '−' : ''}${Math.abs(bal).toFixed(2)}
                  </span>
                </div>

                <div style={{
                  maxHeight: expanded ? '60px' : '0px',
                  overflow: 'hidden',
                  transition: 'max-height 0.3s cubic-bezier(0.4,0,0.2,1)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
                    <div>
                      <div style={{ fontSize: '13px', color: '#9A9080', fontFamily: 'DM Sans' }}>Budget</div>
                      <div style={{ fontSize: '15px', color: '#18231D', fontFamily: 'DM Sans', marginTop: '2px' }}>
                        ${c.totalBudget.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', color: '#9A9080', fontFamily: 'DM Sans' }}>Status</div>
                      <div
                        onClick={(e) => { e.stopPropagation(); store.setActiveCircle(c.id) }}
                        onPointerDown={(e) => e.stopPropagation()}
                        style={{
                          fontSize: '15px', fontFamily: 'DM Sans', marginTop: '2px', cursor: 'pointer',
                          color: c.active ? '#DA8E36' : '#B8AB9C',
                        }}
                      >
                        {c.active ? 'Active' : 'Inactive'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SwipeableRow>
          )
        })}
      </div>

      {visibleCount < circles.length && (
        <div
          onClick={() => setVisibleCount(v => v + 4)}
          style={{
            textAlign: 'center', padding: '16px 0', fontSize: '13px',
            color: '#9A9080', fontFamily: 'DM Sans', cursor: 'pointer',
          }}
        >
          Load more
        </div>
      )}
    </div>
  )
}
