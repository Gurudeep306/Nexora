/* The table of an operation: the row stands left, the column above, the result in the cell. */
export type Tint = 'now' | 'blue' | 'new' | 'bad' | 'dim'
export type Tints = Record<string, Tint | undefined>
export const cell = (a: number, b: number) => `${a}>${b}`
export function Grid({ names, t, sign = '·', tints = {}, heads = {}, label, value, say, onCell, onHead }: { names: string[]; t: number[][]; sign?: string; tints?: Tints; /** Rows and columns that are being used. */ heads?: Record<number, Tint | undefined>; label: string; value?: (a: number, b: number) => string; say?: (a: number, b: number) => string; onCell?: (a: number, b: number) => void; onHead?: (a: number) => void }) {
  const n = names.length
  const text = value ?? ((a: number, b: number) => (t[a][b] < 0 ? '' : names[t[a][b]]))
  return (
    <div className="gp-grid" role="group" aria-label={label} data-many={n > 6 || undefined} style={{ gridTemplateColumns: `minmax(20px, 30px) repeat(${n}, minmax(0, 44px))` }}>
      <i>{sign}</i>{names.map((x, b) => <i key={b} data-tone={heads[b]}>{x}</i>)}
      {names.map((x, a) => [onHead ? <button key={`h${a}`} type="button" className="gp-head" data-tone={heads[a]} aria-label={`${x}: row`} onClick={() => onHead(a)}>{x}</button> : <i key={`h${a}`} data-tone={heads[a]}>{x}</i>, ...names.map((y, b) => {
        const v = text(a, b)
        const p = { 'data-tone': tints[cell(a, b)], 'data-empty': !v || undefined }
        return onCell ? <button key={b} type="button" {...p} aria-label={`${v || 'empty'}: ${say ? say(a, b) : `${x} ${sign} ${y}`}`} onClick={() => onCell(a, b)}>{v}</button> : <b key={b} {...p}>{v}</b>
      })])}
    </div>
  )
}
