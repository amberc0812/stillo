import { useCallback, useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { loadData, saveData, uuid } from './utils/storage.js'
import { todayKey, circleLabel } from './utils/calc.js'
import Splash from './components/Splash.jsx'
import BottomNav from './components/BottomNav.jsx'
import Home from './pages/Home.jsx'
import Setup from './pages/Setup.jsx'
import Adjust from './pages/Adjust.jsx'
import Summary from './pages/Summary.jsx'

// Single source of truth, persisted to localStorage.
function useStore() {
  const [data, setData] = useState(() => {
    const d = loadData()
    // Migration: ensure exactly one active circle for older data
    if (d.circles.length && !d.circles.some((c) => c.active)) {
      d.circles[d.circles.length - 1].active = true
    }
    return d
  })

  useEffect(() => {
    saveData(data)
  }, [data])

  const circles = data.circles
  const activeCircle =
    circles.find((c) => c.active) ||
    (circles.length ? circles[circles.length - 1] : null)

  const createCircle = useCallback(({ totalBudget, days, startDate }) => {
    const circle = {
      id: uuid(),
      label: circleLabel(startDate, days),
      totalBudget,
      days,
      startDate,
      active: true,
      entries: [],
    }
    // New circle becomes the active one; all others deactivate.
    setData((prev) => ({
      ...prev,
      circles: [...prev.circles.map((c) => ({ ...c, active: false })), circle],
    }))
    return circle
  }, [])

  const setActiveCircle = useCallback((id) => {
    setData((prev) => ({
      ...prev,
      circles: prev.circles.map((c) => ({ ...c, active: c.id === id })),
    }))
  }, [])

  const deleteCircle = useCallback((id) => {
    setData((prev) => {
      const remaining = prev.circles.filter((c) => c.id !== id)
      // Always keep exactly one active circle
      if (remaining.length && !remaining.some((c) => c.active)) {
        remaining[remaining.length - 1] = { ...remaining[remaining.length - 1], active: true }
      }
      return { ...prev, circles: remaining }
    })
  }, [])

  const editCircle = useCallback((id, { totalBudget, days, startDate }) => {
    setData((prev) => ({
      ...prev,
      circles: prev.circles.map((c) =>
        c.id === id
          ? { ...c, totalBudget, days, startDate, label: circleLabel(startDate, days) }
          : c,
      ),
    }))
  }, [])

  const addEntry = useCallback((id, { type, amount, date }) => {
    const entry = { id: uuid(), type, amount, date: date || todayKey(), timestamp: Date.now() }
    setData((prev) => ({
      ...prev,
      circles: prev.circles.map((c) =>
        c.id === id ? { ...c, entries: [...c.entries, entry] } : c,
      ),
    }))
  }, [])

  const deleteEntry = useCallback((id, entryId) => {
    setData((prev) => ({
      ...prev,
      circles: prev.circles.map((c) =>
        c.id === id ? { ...c, entries: c.entries.filter((e) => e.id !== entryId) } : c,
      ),
    }))
  }, [])

  return { circles, activeCircle, createCircle, editCircle, addEntry, deleteEntry, setActiveCircle, deleteCircle }
}

export default function App() {
  const store = useStore()
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 1800)
    return () => clearTimeout(t)
  }, [])

  if (showSplash) return <Splash />

  return (
    <div className="app">
      <div className="app-content">
        <Routes>
          <Route path="/" element={<Home store={store} />} />
          <Route path="/setup" element={<Setup store={store} />} />
          <Route path="/adjust" element={<Adjust store={store} />} />
          <Route path="/summary" element={<Summary store={store} />} />
        </Routes>
      </div>
      <BottomNav />
    </div>
  )
}
