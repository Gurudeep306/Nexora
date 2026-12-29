/* The pictures with their points: places in percent of the picture. No React here. */
export interface PhotoPart { name: string; says: string; x: number; y: number; /** On which side of the point the name stands. */ side?: 'left' | 'right' | 'top' | 'bottom'; /** How far the light reaches, in percent of the width. */ r?: number }
export interface Photo { title: string; src: string; size: [number, number]; alt: string; says: string; parts: PhotoPart[] }

export const PHOTOS: Record<'relay' | 'switches' | 'card' | 'stack' | 'nand' | 'module', Photo> = {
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
  stack: {
    title: 'A processor with stacked memory', src: '/coa/mem/stack.webp', size: [1440, 1080],
    alt: 'A large processor chip on a dark slab of silicon. Two towers of thin memory chips stand on each side of it. The front tower is cut open in steps, so that rows of copper wires through its layers can be seen.',
    says: 'Four towers of memory stand right beside the processor. The front one is cut open in steps. Heights are drawn far too large: a real tower is less than a millimetre high.',
    parts: [
      { name: 'Layer', x: 72, y: 43, r: 11, side: 'top', says: 'One memory chip with its banks, ground thinner than a sheet of paper. Today 4 to 16 of them stand on each other.' },
      { name: 'Wires through the chip', x: 69, y: 62, r: 10, side: 'left', says: 'Copper in holes that go straight through the silicon. They join each layer with the next one, by thousands. The short name is TSV, through-silicon via.' },
      { name: 'Base chip', x: 62, y: 78, r: 11, side: 'bottom', says: 'The lowest chip holds no data. It tests the tower, repairs faulty places and talks to the processor.' },
      { name: 'Processor', x: 43, y: 41, r: 17, side: 'top', says: 'It lies a few millimetres away from the memory, not centimetres. Short wires cost little energy.' },
      { name: 'Silicon below', x: 38, y: 69, r: 13, side: 'bottom', says: 'A slab of silicon that carries only wires. Wires on silicon can be far finer than on a board, so there is room for 1,024 or 2,048 data wires for each tower. Its name is interposer.' },
    ],
  },
  nand: {
    title: 'Flash cells, cut open', src: '/coa/mem/cells.webp', size: [1440, 1080],
    alt: 'A block of many thin layers with round pillars standing in holes through all of them. The front is cut through the middle of a row of pillars. On the right the layers end in a staircase, and a wire stands on each step.',
    says: 'The cells do not lie side by side. They stand on top of each other round tall pillars. Nine layers are drawn; chips of 2023 have over 200.',
    parts: [
      { name: 'Word plate', x: 80, y: 62, r: 11, side: 'bottom', says: 'A sheet of metal that surrounds all pillars. It is the gate of all cells on its level: the voltage on it opens or closes them, or pushes electrons in.' },
      { name: 'Channel', x: 40.8, y: 55, r: 7, side: 'top', says: 'Green: a tube of silicon in which the current runs, from the top through all cells down to the bottom.' },
      { name: 'Trap', x: 47.3, y: 66, r: 7, side: 'right', says: 'Yellow: a thin skin in which electrons get stuck. Each place where it passes a plate is one cell. The thin blue skin beside it is the wall they are pushed through.' },
      { name: 'Bit line', x: 52, y: 10, r: 9, side: 'right', says: 'Carries the answer of a pillar away. In a real chip there is a dense field of such lines.' },
      { name: 'Stairs', x: 93, y: 47, r: 12, side: 'left', says: 'Each plate sticks out a little farther than the one above, so that a wire can stand on it. That is the only way to reach every level from the top.' },
    ],
  },
  module: {
    title: 'A memory module of a server', src: '/coa/safe/module.webp', size: [1440, 1080],
    alt: 'A narrow green board with nine black chips in a row and a line of gold contacts along its lower edge.',
    says: 'Count the chips. A module for a normal PC has eight in this row.',
    parts: [
      { name: 'Eight chips', x: 40, y: 50, r: 22, side: 'top', says: 'Each gives 8 bits at a time, together the 64 bits of a word.' },
      { name: 'The ninth', x: 84, y: 42, r: 9, side: 'bottom', says: 'Eight more bits for each word: the check bits. It looks like the others, and costs as much as they do. That is why ECC memory is dearer.' },
      { name: 'Contacts', x: 45, y: 64, r: 14, side: 'bottom', says: 'Seventy-two of them carry data instead of 64. The check itself is done by the processor when the word arrives.' },
    ],
  },
}
