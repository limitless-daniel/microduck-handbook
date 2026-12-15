import { useEffect } from 'react'

/**
 * Adds `.is-visible` to `.reveal` elements as they enter the viewport.
 * Re-runs when `deps` change (e.g. a filter or tab switch renders new cards).
 */
export function useReveal(deps = []) {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.reveal:not(.is-visible)'))
    if (!elements.length) return undefined
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' },
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
