'use client'

import { useEffect, useRef, useState } from 'react'

export function AnimatedNumber({ value, locale }: { value: number; locale: 'ar' | 'en' }) {
  const elementRef = useRef<HTMLSpanElement>(null)
  const [displayed, setDisplayed] = useState(0)
  const hasAnimated = useRef(false)

  useEffect(() => {
    const element = elementRef.current
    if (!element || hasAnimated.current) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasAnimated.current = true
      setDisplayed(value)
      return
    }

    const animate = () => {
      if (hasAnimated.current) return
      hasAnimated.current = true
      const startTime = performance.now()
      const duration = 1500
      const frame = (now: number) => {
        const progress = Math.min((now - startTime) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 4)
        setDisplayed(Math.round(value * eased))
        if (progress < 1) requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    }

    if (!('IntersectionObserver' in window)) {
      animate()
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      animate()
      observer.disconnect()
    }, { threshold: 0.5 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [value])

  return <span className="metric-value" ref={elementRef} aria-label={String(value)}>{new Intl.NumberFormat(locale === 'ar' ? 'ar' : 'en').format(displayed)}</span>
}
