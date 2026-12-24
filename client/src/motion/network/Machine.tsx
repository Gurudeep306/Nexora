/*
  The machines of the network map, drawn in a 52 × 40 box around (0, 0). Each
  shows what it is for: a switch its ports, a router its ways, a server its
  shelves. Ink and paper only; a tone changes the edge (network.css).
*/
import type { ReactElement } from 'react'
import type { Part } from './picture.ts'

const box = (x: number, y: number, w: number, h: number, r: number) => <rect className="nt-face" x={x} y={y} width={w} height={h} rx={r} />
const lights = (xs: number[], y: number) => xs.map((x) => <circle key={x} className="nt-on" cx={x} cy={y} r={1.5} />)

const ART: Record<Part, ReactElement> = {
  laptop: (
    <>
      {box(-17, -17, 34, 24, 3.5)}
      <rect className="nt-screen" x={-13.5} y={-13.5} width={27} height={17} rx={1.5} />
      <path className="nt-line" d="M-9 -8h11M-9 -3.5h16" />
      <path className="nt-face" d="M-22 10h44l-2.6 5.2a2.4 2.4 0 0 1-2.2 1.3h-34.4a2.4 2.4 0 0 1-2.2-1.3z" />
      <path className="nt-line" d="M-4.5 12.8h9" />
    </>
  ),
  phone: (
    <>
      {box(-11, -19, 22, 38, 5)}
      <rect className="nt-screen" x={-8} y={-14.5} width={16} height={26} rx={1.5} />
      <path className="nt-line" d="M-4.5 -9h9M-4.5 -4.5h6M-2.5 15.2h5" />
    </>
  ),
  host: (
    <>
      {box(-19, -16, 38, 26, 3.5)}
      <rect className="nt-screen" x={-15.5} y={-12.5} width={31} height={19} rx={1.5} />
      <path className="nt-line" d="M0 10v6M-9 16.5h18M-10 -6.5h13M-10 -1.5h19" />
    </>
  ),
  server: (
    <>
      {box(-17, -19, 34, 38, 4)}
      <path className="nt-line" d="M-17 -6.3h34M-17 6.3h34M1 -12.7h11M1 0h11M1 12.7h11" />
      {[-12.7, 0, 12.7].map((y) => (
        <g key={y}>{lights([-11.5, -6.5], y)}</g>
      ))}
    </>
  ),
  dns: (
    <>
      {box(-17, -19, 34, 38, 4)}
      <path className="nt-line" d="M-17 -8.5h34" />
      <path className="nt-line" d="M-11 -13.7h9M-10.5 -2.5h7.5M3 -2.5h7.5M-10.5 4.5h7.5M3 4.5h7.5M-10.5 11.5h7.5M3 11.5h7.5" />
      {lights([12], -13.7)}
    </>
  ),
  router: (
    <>
      <circle className="nt-face" r={19} />
      <path className="nt-mark" d="M-4 -4 -11.5 -11.5M-11.5 -6.2V-11.5H-6.2M4 4 11.5 11.5M11.5 6.2V11.5H6.2M11.5 -11.5 4 -4M9.3 -4H4V-9.3M-11.5 11.5 -4 4M-9.3 4H-4V9.3" />
    </>
  ),
  switch: (
    <>
      {box(-25, -13, 50, 26, 4)}
      <path className="nt-mark" d="M-15 -5.5H8M4.2 -9 8 -5.5 4.2 -2M15 1.5H-8M-4.2 -2 -8 1.5 -4.2 5" />
      {lights([-15, -9, -3, 3, 9, 15], 9)}
    </>
  ),
  hub: (
    <>
      {box(-25, -13, 50, 26, 4)}
      <path className="nt-mark" d="M0 -2.5V-8.5M0 -2.5H-13M0 -2.5H13M-9.5 -6 -13 -2.5 -9.5 1M9.5 -6 13 -2.5 9.5 1" />
      {lights([-15, -9, -3, 3, 9, 15], 9)}
    </>
  ),
  bridge: (
    <>
      {box(-25, -13, 50, 26, 4)}
      <path className="nt-mark" d="M-18 6.5C-10 -10 10 -10 18 6.5M-9 -2.2V6.5M0 -5.8V6.5M9 -2.2V6.5M-18 6.5H18" />
    </>
  ),
  access: (
    <>
      {box(-19, 3, 38, 14, 4)}
      <path className="nt-mark" d="M0 3V-5M-6 -8.5a8 8 0 0 1 12 0M-11 -13a15 15 0 0 1 22 0" />
      {lights([-12, -6], 10)}
    </>
  ),
  cloud: <path className="nt-face" d="M-14 14C-23 14 -26 6 -21 1C-22 -6 -14 -10 -9 -7C-6 -16 9 -17 12 -8C20 -10 26 -2 22 4C25 10 20 14 14 14Z" />,
}

export const Machine = ({ part }: { part: Part }) => ART[part]
