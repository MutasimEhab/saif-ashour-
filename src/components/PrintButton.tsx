'use client'

export function PrintButton({ children }: { children: React.ReactNode }) {
  return <button className="button button-secondary print-button" type="button" onClick={() => window.print()}>{children}</button>
}
