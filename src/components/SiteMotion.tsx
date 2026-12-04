'use client'

import { useEffect } from 'react'

export function SiteMotion() {
  useEffect(() => {
    const root = document.documentElement
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((target) => target.setAttribute('data-visible', 'true'))
      return
    }

    root.classList.add('motion-ready')
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.setAttribute('data-visible', 'true')
        currentObserver.unobserve(entry.target)
      })
    }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' })

    targets.forEach((target) => observer.observe(target))
    return () => {
      root.classList.remove('motion-ready')
      observer.disconnect()
    }
  }, [])

  return null
}
