import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { guidePhases } from '../data/guide.js'

const STORAGE_KEY = 'microduck.progress.v1'
const ProgressContext = createContext(null)

export const ALL_STEP_KEYS = guidePhases.flatMap((phase) =>
  phase.steps.map((step) => `${phase.id}:${step.id}`),
)

function readStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((key) => ALL_STEP_KEYS.includes(key))
  } catch {
    return []
  }
}

export function ProgressProvider({ children }) {
  const [done, setDone] = useState(readStored)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(done))
    } catch {
      /* private mode / quota — progress simply stays in memory */
    }
  }, [done])

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY) setDone(readStored())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const toggle = useCallback((key) => {
    setDone((prev) => {
      if (prev.includes(key)) return prev.filter((item) => item !== key)
      if (!ALL_STEP_KEYS.includes(key)) return prev
      return [...prev, key]
    })
  }, [])

  const reset = useCallback(() => setDone([]), [])

  const value = useMemo(() => {
    const doneSet = new Set(done)
    const total = ALL_STEP_KEYS.length
    const completed = ALL_STEP_KEYS.filter((key) => doneSet.has(key)).length
    return {
      done,
      doneSet,
      total,
      completed,
      percent: total ? Math.round((completed / total) * 100) : 0,
      isDone: (key) => doneSet.has(key),
      toggle,
      reset,
      phaseProgress: (phaseId) => {
        const phase = guidePhases.find((item) => item.id === phaseId)
        if (!phase) return { done: 0, total: 0, complete: false }
        const keys = phase.steps.map((step) => `${phaseId}:${step.id}`)
        const count = keys.filter((key) => doneSet.has(key)).length
        return { done: count, total: keys.length, complete: count === keys.length }
      },
      nextPhase: () => {
        const phase = guidePhases.find((item) => {
          const keys = item.steps.map((step) => `${item.id}:${step.id}`)
          return keys.some((key) => !doneSet.has(key))
        })
        return phase?.id || null
      },
    }
  }, [done, toggle, reset])

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}
