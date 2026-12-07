import { AnimatePresence, motion } from 'motion/react'
import { show } from './geometry'

/** Text that pops when its value changes. */
export function Pop({ value, className }: { value: unknown; className?: string }) {
  const s = show(value)
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={s}
        className={className}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.28 }}
      >
        {s}
      </motion.span>
    </AnimatePresence>
  )
}
