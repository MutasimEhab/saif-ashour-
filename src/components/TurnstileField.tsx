'use client'

import { useEffect, useRef, useState } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void; 'expired-callback': () => void; theme: 'auto' }) => string
      remove: (widgetId: string) => void
    }
  }
}

export function TurnstileField() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  const container = useRef<HTMLDivElement>(null)
  const [token, setToken] = useState('')

  useEffect(() => {
    if (!siteKey || !container.current) return
    let widget: string | undefined
    let active = true
    const render = () => {
      if (!active || !window.turnstile || !container.current) return
      widget = window.turnstile.render(container.current, {
        sitekey: siteKey,
        theme: 'auto',
        callback: setToken,
        'expired-callback': () => setToken(''),
      })
    }
    if (window.turnstile) render()
    else {
      let script = document.querySelector<HTMLScriptElement>('script[data-turnstile]')
      if (!script) {
        script = document.createElement('script')
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        script.defer = true
        script.dataset.turnstile = 'true'
        document.head.appendChild(script)
      }
      script.addEventListener('load', render)
      return () => {
        active = false
        script?.removeEventListener('load', render)
        if (widget && window.turnstile) window.turnstile.remove(widget)
      }
    }
    return () => {
      active = false
      if (widget && window.turnstile) window.turnstile.remove(widget)
    }
  }, [siteKey])

  if (!siteKey) return null
  return <div className="turnstile-field"><div ref={container} /><input type="hidden" name="turnstileToken" value={token} /></div>
}
