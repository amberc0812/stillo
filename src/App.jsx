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
  const [data, setData] = useState(loadData)

  useEffect(() => {
    saveData(data)
  }, [data])

  const circles = data.circles
  const activeCircle = circles.length ? circles[circles.length - 1] : null

  const createCircle = useCallback(({ totalBudget, days, startDate }) => {
    const circle = {
      id: uuid(),
      label: circleLabel(startDate, days),
      totalBudget,
      days,
      startDate,
      entries: [],
    }
    setData((prev) => ({ ...prev, circles: [...prev.circles, circle] }))
    return circle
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

  return { circles, activeCircle, createCircle, editCircle, addEntry, deleteEntry }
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
