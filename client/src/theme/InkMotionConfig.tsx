import type { ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { useInk } from '@/lib/ink'
import { useReducedMotionInk } from '@/lib/inkMotion'

/**
 * Every Motion animation honours reduced motion: the OS setting always, and
 * under Nexora Ink also Appearance → Reduce motion (docs/redesign/01 §8.2).
 */
export function InkMotionConfig({ children }: { children: ReactNode }) {
  const ink = useInk()
  const reduce = useReducedMotionInk()
  return <MotionConfig reducedMotion={ink && reduce ? 'always' : 'user'}>{children}</MotionConfig>
}
