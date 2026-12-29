/* The keypad of a board that has one, and the door that its circuit moves. */
import type { Board } from './kit.ts'

type Pad = NonNullable<Board['pad']>
export function Keypad({ pad, busy, last, open, dead, code, onKey, onClear, onCode }: { pad: Pad; code: number[]; busy: boolean; last: string | null; open: boolean; dead: boolean; onKey: (name: string) => void; onClear: () => void; onCode: (bits: string[]) => void }) {
  return (
    <div className="pad">
      <svg className="pad-door" viewBox="0 0 120 118" role="img" aria-label={open ? 'The door is open' : dead ? 'The door is shut, and the lock is dead' : 'The door is shut'} data-open={open || undefined} data-dead={dead || undefined}>
        <rect x="8" y="6" width="104" height="106" rx="4" className="pad-frame" />
        <path d="M18 112V16H94V112Z" className="pad-room" />
        <path d="M18 112L42 96H70L94 112Z" className="pad-floor" />
        <g className="pad-leaf"><path d="M18 16H94V112H18Z" className="pad-wood" /><path d="M28 28H84V56H28ZM28 66H84V100H28Z" className="pad-panel" /><circle cx="86" cy="62" r="3.4" className="pad-knob" /></g>
        <rect x="88" y="72" width="16" height="7" rx="2" className="pad-bolt" />
        <circle cx="104" cy="60" r="3.4" className="pad-lamp" />
      </svg>
      <div className="pad-keys" role="group" aria-label="Keypad">
        {pad.keys.map((k) => <button key={k.name} type="button" disabled={busy} data-last={last === k.name || undefined} onClick={() => onKey(k.name)}>{k.name}</button>)}
      </div>
      <div className="pad-more">
        <div role="group" aria-label="The right code"><span>The code</span><div>{pad.code.map((c, i) => <button key={c.name} type="button" aria-label={`${c.name} digit: ${code[i]}, tap for the next`} onClick={() => onCode(c.bits)}>{code[i]}</button>)}</div></div>
        <button type="button" className="pad-clear" disabled={busy} onClick={onClear}>{pad.clear.name}</button>
      </div>
    </div>
  )
}
