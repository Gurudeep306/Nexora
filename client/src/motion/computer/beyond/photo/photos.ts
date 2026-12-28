/* The pictures with their points: places in percent of the picture. No React here. */
export interface PhotoPart { name: string; says: string; x: number; y: number; /** On which side of the point the name stands. */ side?: 'left' | 'right' | 'top' | 'bottom'; /** How far the light reaches, in percent of the width. */ r?: number }
export interface Photo { title: string; src: string; size: [number, number]; alt: string; says: string; parts: PhotoPart[] }

export const PHOTOS: Record<'relay' | 'switches' | 'card', Photo> = {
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
  card: {
    title: 'A graphics card with its cooler off', src: '/coa/gpu/card.webp', size: [1440, 1080],
    alt: 'A dark circuit board with a large bare chip in a metal frame, eight black memory chips round it, two rows of coils, four sockets for screens on the left and a comb of gold contacts below.',
    says: 'A second computer inside the computer: it has its own processor, its own memory and its own power supply. Tap the parts.',
    parts: [
      { name: 'Graphics chip', x: 52.6, y: 45, r: 12, side: 'top', says: 'The processor. The green fields are groups of lanes, the blue one in the middle is a cache they share. This one is drawn with 16 groups; the largest chips of 2026 have far more.' },
      { name: 'Memory', x: 67.5, y: 45.5, r: 9, says: 'Eight chips, as close to the processor as they can be, each with wires of its own. All of them deliver at the same time. That is where the speed comes from.' },
      { name: 'Power', x: 27, y: 48, r: 17, side: 'top', says: 'Turns 12 volts into about 1 volt. A large chip then needs hundreds of amperes, so there is a whole row of these, on both sides.' },
      { name: 'Screens', x: 7.5, y: 62, r: 12, side: 'bottom', says: 'The sockets for the screens. The finished picture leaves the card here, without going back to the CPU.' },
      { name: 'To the CPU', x: 48, y: 74, r: 22, side: 'bottom', says: 'Gold contacts for the main board. All work comes in through here, and it is the narrowest place of all: the memory on the card is many times faster.' },
      { name: 'Power plug', x: 60, y: 27, r: 9, side: 'top', says: 'The contacts below cannot carry enough power, so a cable brings the rest.' },
    ],
  },
}
