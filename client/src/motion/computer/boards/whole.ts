/*
  The whole machine on one board: a processor with a pipeline, a TLB and a cache, the memory with its pages, the disk
  with its DMA controller, and a screen. The wide and the narrow drawing have the same ids.
*/
import type { BoardPart, BoardWire, Drawing } from '../picture.ts'

const PARTS: Omit<BoardPart, 'at'>[] = [
  { id: 'cpu', shape: 'group', name: 'Processor' },
  { id: 'memory', shape: 'group', name: 'Memory', hue: 'memory' },
  { id: 'F', shape: 'box', name: 'Fetch', hue: 'control' },
  { id: 'D', shape: 'box', name: 'Decode', hue: 'control' },
  { id: 'X', shape: 'box', name: 'Execute', hue: 'control' },
  { id: 'M', shape: 'box', name: 'Memory', short: 'Mem', hue: 'control' },
  { id: 'W', shape: 'box', name: 'Write', hue: 'control' },
  { id: 'pc', shape: 'box', name: 'PC', hue: 'register' },
  { id: 'r1', shape: 'reg', name: 'R1', hue: 'register' },
  { id: 'r2', shape: 'reg', name: 'R2', hue: 'register' },
  { id: 'alu', shape: 'alu', name: 'ALU', hue: 'alu', dir: 'down' },
  { id: 'tlb', shape: 'box', name: 'TLB', hue: 'alu' },
  { id: 'cache', shape: 'box', name: 'Cache', hue: 'memory' },
  { id: 'table', shape: 'reg', name: 'page table', short: 'table', hue: 'control' },
  { id: 'f2', shape: 'reg', name: 'frame 2', hue: 'memory' },
  { id: 'f5', shape: 'reg', name: 'frame 5', hue: 'memory' },
  { id: 'f7', shape: 'reg', name: 'frame 7', hue: 'memory' },
  { id: 'dma', shape: 'box', name: 'DMA', hue: 'io' },
  { id: 'disk', shape: 'box', name: 'Disk', hue: 'io' },
  { id: 'screen', shape: 'box', name: 'Screen', hue: 'io' },
]
const drawing = (cols: number, rows: number, at: Record<string, BoardPart['at']>, wires: BoardWire[]): Drawing => ({ cols, rows, parts: PARTS.map((p) => ({ ...p, at: at[p.id] })), wires })

export const WIDE = drawing(64, 30.6, {
  cpu: [0, 0, 39, 20.6], memory: [45, 0, 19, 16.4],
  F: [1.2, 2.9, 6.5, 3.4], D: [8.7, 2.9, 6.5, 3.4], X: [16.2, 2.9, 6.5, 3.4], M: [23.7, 2.9, 6.5, 3.4], W: [31.2, 2.9, 6.5, 3.4],
  pc: [1.2, 8.6, 6.5, 3.6], r1: [8.7, 8.3, 6.5, 2.6], r2: [8.7, 11.4, 6.5, 2.6], alu: [16.2, 8.3, 6.5, 4],
  tlb: [1.2, 16, 14, 3.5], cache: [21.5, 16, 16.2, 3.5],
  table: [46, 2.8, 17, 2.7], f2: [46, 6, 17, 2.7], f5: [46, 9.2, 17, 2.7], f7: [46, 12.4, 17, 2.7],
  dma: [1.2, 26.4, 14, 3.6], disk: [23, 26.4, 14, 3.6], screen: [47.5, 26.4, 14, 3.6],
}, [
  { id: 'fd', pts: [[7.7, 4.6], [8.7, 4.6]] }, { id: 'dx', pts: [[15.2, 4.6], [16.2, 4.6]] }, { id: 'xm', pts: [[22.7, 4.6], [23.7, 4.6]] }, { id: 'mw', pts: [[30.2, 4.6], [31.2, 4.6]] },
  { id: 'xalu', pts: [[19.4, 6.3], [19.4, 8.3]], arrow: 'both' },
  { id: 'forward', pts: [[33.2, 2.9], [33.2, 1.3], [19.4, 1.3], [19.4, 2.9]], arrow: 'end' },
  { id: 'pctlb', pts: [[4.4, 12.2], [4.4, 16]], arrow: 'end' },
  { id: 'mtlb', pts: [[26, 6.3], [26, 14.8], [12, 14.8], [12, 16]], arrow: 'end' },
  { id: 'tlbcache', pts: [[15.2, 17.7], [21.5, 17.7]], arrow: 'end' },
  { id: 'code', pts: [[24, 16], [24, 7.2], [6.4, 7.2], [6.4, 6.3]], arrow: 'end' },
  { id: 'store', pts: [[28.6, 6.3], [28.6, 16]], arrow: 'end' },
  { id: 'load', pts: [[34.4, 16], [34.4, 6.3]], arrow: 'end' },
  { id: 'walk', pts: [[8.2, 19.5], [8.2, 23.4], [54.5, 23.4], [54.5, 16.4]], bus: true, arrow: 'both' },
  { id: 'line', pts: [[29.6, 19.5], [29.6, 23.4], [54.5, 23.4], [54.5, 16.4]], bus: true, arrow: 'both', name: 'bus', nameAt: [42, 22] },
  { id: 'pagein', pts: [[29.6, 26.4], [29.6, 23.4], [54.5, 23.4], [54.5, 16.4]], bus: true, arrow: 'both' },
  { id: 'show', pts: [[29.6, 19.5], [29.6, 23.4], [54.5, 23.4], [54.5, 26.4]], bus: true, arrow: 'end' },
  { id: 'command', pts: [[15.2, 28.2], [23, 28.2]], arrow: 'both' },
  { id: 'order', pts: [[5, 20.6], [5, 26.4]], arrow: 'end', name: 'order', nameAt: [2.6, 24.6] },
  { id: 'interrupt', pts: [[12.4, 26.4], [12.4, 20.6]], arrow: 'end', name: 'interrupt', nameAt: [16, 24.8] },
])

export const NARROW = drawing(32.6, 47.2, {
  cpu: [0, 0, 32.6, 20.6], memory: [4.4, 26, 25.8, 9.2],
  F: [0.8, 2.9, 5.8, 3.4], D: [7.1, 2.9, 5.8, 3.4], X: [13.4, 2.9, 5.8, 3.4], M: [19.7, 2.9, 5.8, 3.4], W: [26, 2.9, 5.8, 3.4],
  pc: [0.8, 8.6, 5.8, 3.6], r1: [7.1, 8.3, 5.8, 2.6], r2: [7.1, 11.4, 5.8, 2.6], alu: [13.4, 8.3, 5.8, 4],
  tlb: [0.8, 16, 11.4, 3.5], cache: [16.6, 16, 15.2, 3.5],
  table: [5, 28.4, 12.1, 2.7], f2: [17.5, 28.4, 12.1, 2.7], f5: [5, 31.7, 12.1, 2.7], f7: [17.5, 31.7, 12.1, 2.7],
  dma: [0.6, 42.4, 9.6, 3.6], disk: [12, 42.4, 9.6, 3.6], screen: [23.2, 42.4, 9, 3.6],
}, [
  { id: 'fd', pts: [[6.6, 4.6], [7.1, 4.6]] }, { id: 'dx', pts: [[12.9, 4.6], [13.4, 4.6]] }, { id: 'xm', pts: [[19.2, 4.6], [19.7, 4.6]] }, { id: 'mw', pts: [[25.5, 4.6], [26, 4.6]] },
  { id: 'xalu', pts: [[16.3, 6.3], [16.3, 8.3]], arrow: 'both' },
  { id: 'forward', pts: [[27.6, 2.9], [27.6, 1.3], [16.3, 1.3], [16.3, 2.9]], arrow: 'end' },
  { id: 'pctlb', pts: [[3.7, 12.2], [3.7, 16]], arrow: 'end' },
  { id: 'mtlb', pts: [[21, 6.3], [21, 14.8], [9.6, 14.8], [9.6, 16]], arrow: 'end' },
  { id: 'tlbcache', pts: [[12.2, 17.7], [16.6, 17.7]], arrow: 'end' },
  { id: 'code', pts: [[19.4, 16], [19.4, 7.2], [5.4, 7.2], [5.4, 6.3]], arrow: 'end' },
  { id: 'store', pts: [[24.2, 6.3], [24.2, 16]], arrow: 'end' },
  { id: 'load', pts: [[28.9, 16], [28.9, 6.3]], arrow: 'end' },
  { id: 'walk', pts: [[8.6, 19.5], [8.6, 26]], bus: true, arrow: 'both' },
  { id: 'line', pts: [[22, 19.5], [22, 26]], bus: true, arrow: 'both', name: 'bus', nameAt: [25, 23.4] },
  { id: 'pagein', pts: [[16.8, 42.4], [16.8, 35.2]], bus: true, arrow: 'both' },
  { id: 'show', pts: [[22, 19.5], [22, 23.4], [31.4, 23.4], [31.4, 38.4], [27.7, 38.4], [27.7, 42.4]], arrow: 'end' },
  { id: 'command', pts: [[10.2, 44.2], [12, 44.2]], arrow: 'both' },
  { id: 'order', pts: [[1.2, 20.6], [1.2, 42.4]], arrow: 'end' },
  { id: 'interrupt', pts: [[3, 42.4], [3, 20.6]], arrow: 'end', name: 'interrupt', nameAt: [7, 38.8] },
])
