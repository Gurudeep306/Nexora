/* The pictures with their points: places in percent of the picture. No React here. */
export interface PhotoPart { name: string; says: string; x: number; y: number; /** On which side of the point the name stands. */ side?: 'left' | 'right' | 'top' | 'bottom'; /** How far the light reaches, in percent of the width. */ r?: number }
export interface Photo { title: string; src: string; size: [number, number]; alt: string; says: string; parts: PhotoPart[] }

export const PHOTOS: Record<'relay' | 'switches', Photo> = {
  relay: {
    title: 'A relay with its cover off', src: '/coa/old/relay.webp', size: [1440, 1080],
    alt: 'A telephone relay: a copper coil on an iron core, a small iron plate at its end, and brass springs with silver points above it.',
    says: 'A switch that is moved by a current. Tap its parts in the order in which they act: coil, iron core, plate, finger, contacts.',
    parts: [
      { name: '1 Coil', x: 50, y: 55, r: 20, side: 'bottom', says: 'Some thousand turns of thin copper wire. When a current flows through it, it becomes a magnet.' },
      { name: '2 Iron core', x: 65.5, y: 45, says: 'The iron inside the coil. It gathers the magnetism and brings it to its end.' },
      { name: '3 Plate', x: 69, y: 50, side: 'bottom', says: 'A piece of iron on a hinge. The magnet pulls it to the core. This is the part that has weight, and it takes some thousandths of a second.' },
      { name: '4 Finger', x: 49, y: 38.5, side: 'left', r: 9, says: 'Goes along with the plate and lifts the springs above it.' },
      { name: '5 Contacts', x: 63, y: 26, side: 'top', r: 10, says: 'Silver points on brass springs. When they touch, another current can flow: into the coil of the next relay, for example.' },
    ],
  },
  switches: {
    title: 'Three switches beside a ruler', src: '/coa/old/switches.webp', size: [1440, 1080],
    alt: 'A glowing vacuum tube, a small metal transistor on three legs and an early chip in white ceramic, side by side above a ruler in centimetres.',
    says: 'The same job, three times: let a current pass, or hold it back. The ruler is in centimetres.',
    parts: [
      { name: 'Valve', x: 24, y: 40, r: 22, side: 'right', says: 'A hot wire sends out electrons, and a grid between them and the plate holds them back or lets them pass. It must glow to work, so it needs heat, room, and one day a new one.' },
      { name: 'Transistor', x: 52, y: 60, r: 10, side: 'top', says: 'One switch in a metal can. The part that works is a crumb of germanium or silicon inside; almost all you see is the housing and the legs.' },
      { name: 'Chip', x: 72, y: 66, r: 13, side: 'top', says: 'Under the gold lid lies one piece of silicon. In 1971 it held 2,300 transistors, wires included. The housing is large only because of its legs.' },
    ],
  },
}
