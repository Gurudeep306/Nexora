/*
  A Nexora Line icon (docs/redesign/01 §6.5–6.8): the site's own 24 glyphs for
  places and core actions, drawn on a 24 grid at 1.5px whatever the size.
  `current` adds the one filled counter that marks the place you are in.
  Use it through <Icon line="home" current />.
*/
import type { SVGProps } from 'react'
import { cn } from '@/lib/utils'
import { LINE_ICONS, type LineIconName } from './data'

export interface LineIconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'children'> {
  line: LineIconName
  current?: boolean
  size?: 16 | 20 | 24
  label?: string
}

export function LineIcon({ line, current, size = 20, label, className, ...rest }: LineIconProps) {
  const g = LINE_ICONS[line]
  if (!g) return null
  const a11y = label ?? rest['aria-label']
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('nx-icon nx-line shrink-0', className)}
      data-line={line}
      data-current={current ? '' : undefined}
      aria-hidden={a11y ? undefined : true}
      role={a11y ? 'img' : undefined}
      aria-label={a11y}
      focusable="false"
      {...rest}
    >
      {g.paths.map((d) => (
        <path key={d} d={d} vectorEffect="non-scaling-stroke" />
      ))}
      {g.dot && <circle cx={g.dot[0]} cy={g.dot[1]} r={1.25} fill="currentColor" stroke="none" />}
      {current && <path d={g.counter} fill="currentColor" stroke="none" />}
    </svg>
  )
}
