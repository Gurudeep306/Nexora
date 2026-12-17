/*
  The printed footer line (docs/redesign/06 D4): "nexoraguru.in/<page> ·
  printed 17 Dec 2026", filled just before printing so it names the page and
  the day it was printed. Hidden on screen (styles/print.css).
*/
import { useEffect, useState } from 'react'

export function PrintFooter() {
  const [line, setLine] = useState('')
  useEffect(() => {
    const fill = () => {
      const day = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      setLine(`nexoraguru.in${location.pathname} · printed ${day}`)
    }
    window.addEventListener('beforeprint', fill)
    return () => window.removeEventListener('beforeprint', fill)
  }, [])
  return (
    <p className="print-only print-foot" aria-hidden="true">
      {line}
    </p>
  )
}
