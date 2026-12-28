/* Five machines, opened. Our own models (scripts/coa/parts/models_machines.py); places in percent of the picture. */
import type { Photo } from '../photo/photos.ts'
import type { MachineId } from '../rules/today.ts'

export const MACHINE_PHOTOS: Record<MachineId, Photo> = {
  watch: {
    title: 'A watch, opened', src: '/coa/today/watch.webp', size: [1440, 1080],
    alt: 'A smart watch with its screen lifted off. In the metal case lie a battery and a small sealed module.',
    says: 'The smallest computer in this lesson. Tap a part. Nearly all of the room goes to the battery.',
    parts: [
      { name: 'Whole computer', x: 73, y: 40, r: 11, side: 'right', says: 'Processor, main memory, storage and radio, cast together into one block. There is no room for a main board.' },
      { name: 'Battery', x: 60, y: 47, r: 13, side: 'bottom', says: 'It holds about 1.2 watt-hours. That must last a day, so the watch may use less than a tenth of a watt on average.' },
      { name: 'Screen', x: 24, y: 58, r: 21, side: 'bottom', says: 'Every pixel is a lamp of its own. Black pixels are off, and that is why watch faces are black.' },
      { name: 'Crown', x: 79.5, y: 29, r: 6, side: 'right', says: 'A small sensor sees it turn. For the computer it is just one more input.' },
    ],
  },
  phone: {
    title: 'A phone, opened', src: '/coa/today/phone.webp', size: [1440, 1080],
    alt: 'A phone with its back lifted off: two cameras on the left, a narrow board with chips along the top, and a large battery.',
    says: 'Tap a part. The computer itself is the narrow strip above the battery.',
    parts: [
      { name: 'Processor', x: 46, y: 43.5, r: 9, side: 'bottom', says: 'Six cores, GPU, neural engine and video block on one chip. The main memory lies in the same package.' },
      { name: 'Flash storage', x: 57, y: 41, r: 8, side: 'top', says: 'One chip with many layers of cells. All photos and apps are here.' },
      { name: 'Modem', x: 65.5, y: 38.5, r: 7, side: 'top', says: 'Talks to the mast, which may stand kilometres away. With poor reception it needs more power than the processor.' },
      { name: 'Power chip', x: 36, y: 44.5, r: 7, side: 'top', says: 'Makes a dozen different voltages from one battery, and switches off whatever sleeps.' },
      { name: 'Battery', x: 60, y: 60, r: 21, side: 'bottom', says: 'About 14 watt-hours. There is no fan: all heat must leave through the back.' },
      { name: 'Cameras', x: 20, y: 57, r: 14, side: 'bottom', says: 'Behind each lens lies a chip with millions of light cells. The rest of the picture is made by computing.' },
      { name: 'Charging coil', x: 51.5, y: 18, r: 14, side: 'top', says: 'A coil in the charger makes a changing magnetic field, and this one turns it back into current.' },
    ],
  },
  laptop: {
    title: 'A laptop, opened', src: '/coa/zoom/rest-0.webp', size: [1440, 1080], alt: 'A laptop with its keyboard lifted: a small board and a fan at the back, four flat batteries in front.',
    says: 'You know this one from the zoom. Tap a part, and compare the size of the board with that of the batteries.',
    parts: [
      { name: 'Main board', x: 47, y: 57, r: 13, side: 'top', says: 'Processor, main memory and flash. In the phone the same three lie on a strip as wide as a finger.' },
      { name: 'Fan', x: 63, y: 50, r: 8, side: 'right', says: 'It lets the chip use some tens of watts for hours. A phone must slow down after minutes.' },
      { name: 'Battery', x: 55, y: 71, r: 21, side: 'bottom', says: 'About 72 watt-hours, five times as much as in the phone.' },
      { name: 'Ports', x: 28, y: 65, r: 9, side: 'left', says: 'Up to 100 watts can come in through one of them, and pictures for a second screen can go out.' },
      { name: 'Screen', x: 50, y: 13, r: 20, side: 'left', says: 'While you read, it is the screen that uses most of the energy, not the processor.' },
    ],
  },
  server: {
    title: 'A server, opened', src: '/coa/today/server.webp', size: [1440, 1080],
    alt: 'A flat metal box without its lid: a row of drives in front, a row of fans, two processors between memory modules, power supplies at the back.',
    says: 'No screen and no keyboard. Tap a part. Cool air comes in at the front and leaves at the back.',
    parts: [
      { name: 'Processor, bare', x: 41.5, y: 53.5, r: 9, side: 'left', says: 'Under this lid lie 192 cores on 12 chips. Its heat sink has been taken off for you.' },
      { name: 'Processor, cooled', x: 61, y: 42, r: 10, side: 'top', says: 'The second one, with its heat sink on. Both can work on the same memory.' },
      { name: 'Main memory', x: 48.5, y: 50, r: 9, side: 'bottom', says: 'Twenty-four modules of 64 GB, twelve for each processor. All twelve are read at the same time.' },
      { name: 'Fans', x: 58, y: 66, r: 16, side: 'bottom', says: 'They blow all the time, and loudly. That is why nobody sits in the same room.' },
      { name: 'Drives', x: 70, y: 76, r: 17, side: 'bottom', says: 'Flash drives that can be pulled out while the server runs.' },
      { name: 'Two power supplies', x: 26, y: 26, r: 12, side: 'left', says: 'One is enough. The other is there for the day when the first one fails.' },
      { name: 'Network card', x: 35, y: 25, r: 9, side: 'top', says: 'The only way in and out. Everything you ask of a website passes through a card like this one.' },
    ],
  },
  super: {
    title: 'A supercomputer', src: '/coa/today/hall.webp', size: [1440, 1080],
    alt: 'An aisle between two rows of tall black cabinets with small green lights and pipes above.',
    says: '', parts: [],
  },
}
