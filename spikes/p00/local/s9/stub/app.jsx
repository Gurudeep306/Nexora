// S9 stub lesson: React 19, one real lesson's text, a first view (SVG, 24 boxes) and a Run
// button that loads the S1 engine (QuickJS + instrumentation) only when pressed.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import paras from './lesson.json'
function FirstView({ step }) {
  const xs = Array.from({ length: 24 }, (_, i) => i)
  return <svg viewBox="0 0 360 120" width="100%" role="img" aria-label="Array of 24 numbers">{xs.map((i) => (
    <g key={i} transform={`translate(${(i % 12) * 30} ${Math.floor(i / 12) * 44 + (i === step % 24 ? -6 : 0)})`}><rect width="26" height="34" rx="6" fill={i === step % 24 ? '#4f5bd5' : '#e4e7f2'} /><text x="13" y="22" textAnchor="middle" fontSize="12">{(i * 7) % 31}</text></g>))}</svg>
}
function App() {
  const [step, setStep] = useState(0)
  const [eng, setEng] = useState('')
  const run = async () => { const t0 = performance.now(); setEng('loading…'); const m = await import('./engine.mjs'); const r = await m.run('batched'); window.__engine = { readyAndRunMs: Math.round(performance.now() - t0), steps: r.steps }; setEng(`${r.steps} steps recorded`) }
  return <main style={{ maxWidth: 680, margin: '0 auto', padding: 16, font: '16px/1.6 system-ui' }}>
    <h1>Booth's multiplication</h1>
    <FirstView step={step} />
    <p><button id="next" onClick={() => setStep(step + 1)}>Next step</button> <button id="run" onClick={run}>Run the code</button> <span id="eng">{eng}</span></p>
    {paras.map((p, i) => <p key={i}>{p}</p>)}
  </main>
}
createRoot(document.getElementById('root')).render(<App />)
