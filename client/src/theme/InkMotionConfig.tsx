import type { ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { useReducedMotionInk } from '@/lib/inkMotion'

/**
 * Every Motion animation honours reduced motion: the OS setting always, and
 * under Nexora Ink also Appearance → Reduce motion (docs/redesign/01 §8.2).
 */
export function InkMotionConfig({ children }: { children: ReactNode }) {
  const reduce = useReducedMotionInk()
  return <MotionConfig reducedMotion={reduce ? 'always' : 'user'}>{children}</MotionConfig>
}
