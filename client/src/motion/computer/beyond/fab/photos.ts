/* The pictures of chapter 17 with their points. No React here. */
import type { Photo } from '../photo/photos.ts'

export const FAB: Record<'sand' | 'euv' | 'stack', Photo> = {
  sand: {
    title: 'From sand to a chip', src: '/coa/fab/sand.webp', size: [1600, 1000],
    alt: 'On a dark table: a dish of pale sand, a large dark shining crystal shaped like a barrel with a point, a round wafer in rainbow colours, and a small chip in its package.',
    says: 'Four stations of the same matter, in their true sizes. Tap them from left to right.',
    parts: [
      { name: '1 Sand', x: 21, y: 63, r: 11, side: 'top', says: 'Clean quartz sand: silicon and oxygen. With heat and carbon the oxygen is taken away. Then it is cleaned until only about one atom in a billion is a stranger.' },
      { name: '2 Crystal', x: 45, y: 33, r: 20, side: 'top', says: 'The clean silicon is melted, a small seed crystal touches it and is slowly drawn up, turning. The atoms line up behind it. The result is one single crystal, 30 cm thick.' },
      { name: '3 Wafer', x: 59.5, y: 47, r: 13, side: 'right', says: 'The crystal is sawn into discs less than a millimetre thin and polished like a mirror. This one is finished: the rainbow comes from billions of lines that are finer than light.' },
      { name: '4 Chip', x: 80, y: 67, r: 8, side: 'top', says: 'The disc is cut, each piece is tested and put into a package that brings its tiny wires to contacts a board can use.' },
    ],
  },
  euv: {
    title: 'The light machine', src: '/coa/fab/euv.webp', size: [1600, 1000],
    alt: 'Inside a dark steel chamber: tin drops fall from a nozzle, a laser hits one, violet light goes from a dish over several mirrors and a mask to a round wafer.',
    says: 'The machine that prints the finest layers, much simplified: a real one has more mirrors. Follow the light from 1 to 6.',
    parts: [
      { name: '1 Tin drops', x: 19.6, y: 40, r: 8, side: 'right', says: 'Drops of molten tin fall from a nozzle, each a fortieth of a millimetre small. 50,000 of them every second.' },
      { name: '2 Laser', x: 20, y: 65.5, r: 9, side: 'right', says: 'A laser hits each drop twice: first it is pressed flat, then it becomes a hot plasma. That sends out light of 13.5 nm.' },
      { name: '3 Collecting mirror', x: 13, y: 76, r: 13, side: 'bottom', says: 'Gathers the light and sends it on its way. No lens can do this: glass swallows light of 13.5 nm, and so does air. That is why there are only mirrors, and why the chamber is empty.' },
      { name: '4 Mirrors', x: 45.5, y: 71, r: 12, side: 'bottom', says: 'Each is a stack of many thin layers, polished to the atom. Even so it swallows about a third of the light. After ten of them only a few percent would be left.' },
      { name: '5 Mask', x: 57.5, y: 20, r: 11, side: 'right', says: 'Carries the pattern of one layer, four times as large. Even the mask is a mirror here.' },
      { name: '6 Wafer', x: 83, y: 83, r: 12, side: 'top', says: 'The pattern arrives four times smaller, on a field of 26 × 33 mm. Then the table moves on to the next field, to a place that must fit to a few nanometres.' },
    ],
  },
  stack: {
    title: 'Several chips in one package', src: '/coa/fab/stack.webp', size: [1440, 1080],
    alt: 'A package without its lid: on a green carrier lies a plate of silicon with two processor chips, a larger chip for input and output, and four stacks of memory. A small chip floats above one of the processors.',
    says: 'A processor of today with its lid off. It is made up here, but every part exists in real products. Tap the parts; one is lifted, so that you can see what lies below.',
    parts: [
      { name: 'Computing', x: 37, y: 47, r: 12, side: 'left', says: 'Two small chips with cores, made in the newest and most expensive process. If one has a fault, only this one is thrown away.' },
      { name: 'Cache on top', x: 54.5, y: 29, r: 10, side: 'top', says: 'A chip that is only memory. It lies on the one below, copper on copper, with thousands of connections on each square millimetre. In the picture it is lifted.' },
      { name: 'In and out', x: 56, y: 62, r: 14, side: 'bottom', says: 'Wires to the outside do not get better when they are made smaller. So this chip is made in an older, cheaper process.' },
      { name: 'Memory stack', x: 77, y: 43, r: 12, side: 'top', says: 'Eight thin memory chips above each other, with wires straight through the silicon. This is HBM.' },
      { name: 'Silicon plate', x: 24.5, y: 71, r: 9, side: 'bottom', says: 'It computes nothing. It only carries wires, much finer than a circuit board could. So the chips on it talk almost as if they were one.' },
      { name: 'Carrier', x: 80, y: 74, r: 13, side: 'bottom', says: 'Spreads the fine contacts out to solder balls that fit a main board.' },
    ],
  },
}
