/*
  The stack: push and pop in the four orders a machine may choose, calls that
  keep their way back there, and register windows. No drawing here.
  The second engine is content/gate-notes/_checks/coa/_isa.py.
*/

/** Which way it grows, and whether SP points to the top item or to the first free place. */
export interface Order { grows: 'up' | 'down'; sp: 'top' | 'free' }
export interface Stack { sp: number; mem: Record<number, string>; order: Order }

/** Where a push writes, and SP after it. `size`: addresses of one item. */
export function push(s: Stack, v: string, size: number): { at: number; stack: Stack } {
  const next = s.sp + (s.order.grows === 'up' ? size : -size)
  const at = s.order.sp === 'top' ? next : s.sp
  return { at, stack: { ...s, sp: next, mem: { ...s.mem, [at]: v } } }
}
/** What a pop reads. The word stays in memory; it only no longer counts. */
export function pop(s: Stack, size: number): { at: number; v: string; stack: Stack } {
  const back = s.sp + (s.order.grows === 'up' ? -size : size)
  const at = s.order.sp === 'top' ? s.sp : back
  const v = s.mem[at]
  if (v === undefined) throw new Error('This stack is empty: there is nothing to take off.')
  return { at, v, stack: { ...s, sp: back } }
}

export interface CallRules {
  /** Bytes of a CALL, of PC and, when it is kept too, of the status word. */
  call: number
  pc: number
  psw?: number
}
export type CallMove =
  | { do: 'fetch'; at: number; pc: number }
  | { do: 'push'; what: 'PC' | 'PSW'; v: number | null; at: number; sp: number }
  | { do: 'jump'; pc: number }
  | { do: 'pop'; what: 'PC' | 'PSW'; at: number; sp: number; pc: number }

/** Calls (the address of a routine) and returns (null), one after another. `body`: bytes that a routine runs before its next call or return. */
export function calls(todo: (number | null)[], r: CallRules, start: { pc: number; sp: number; order: Order }, body = 0): CallMove[] {
  let s: Stack = { sp: start.sp, mem: {}, order: start.order }
  let pc = start.pc
  const out: CallMove[] = []
  todo.forEach((to, i) => {
    if (i) pc += body
    if (to === null) {
      if (r.psw) {
        const p = pop(s, r.psw)
        s = p.stack
        out.push({ do: 'pop', what: 'PSW', at: p.at, sp: s.sp, pc })
      }
      const p = pop(s, r.pc)
      s = p.stack
      pc = Number(p.v)
      out.push({ do: 'pop', what: 'PC', at: p.at, sp: s.sp, pc })
      return
    }
    out.push({ do: 'fetch', at: pc, pc: pc + r.call })
    pc += r.call
    const a = push(s, String(pc), r.pc)
    s = a.stack
    out.push({ do: 'push', what: 'PC', v: pc, at: a.at, sp: s.sp })
    if (r.psw) {
      const b = push(s, 'PSW', r.psw)
      s = b.stack
      out.push({ do: 'push', what: 'PSW', v: null, at: b.at, sp: s.sp })
    }
    pc = to
    out.push({ do: 'jump', pc })
  })
  return out
}

export interface Windows { windows: number; ins: number; locals: number; globals: number }
/** Every window adds its locals and the registers it hands on; those it is given belong to the window before. */
export const windowRegisters = (w: Windows) => w.globals + w.windows * (w.locals + w.ins)
/** Windows that have to be put into memory when calls go `depth` deep (the first routine counts). One window stays free for the hand-over. */
export const spilled = (w: Windows, depth: number) => Math.max(0, depth - (w.windows - 1))
