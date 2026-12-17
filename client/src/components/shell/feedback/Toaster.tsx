/*
  The shell's two toasters (docs/redesign/02-shell.md §14): the default one
  (undo and background events, bottom right; top centre on phones) and
  `alerts` (message alerts, top right), so a burst of messages never pushes an
  Undo out of reach. Both are the kit's Ink toaster (Sonner, MIT).
*/
import { Toaster as InkToaster } from '@/components/sc/sonner'
import { ALERTS_TOASTER } from './toast'

export function ShellToaster() {
  return (
    <>
      <InkToaster />
      <InkToaster id={ALERTS_TOASTER} position="top-right" hotkey={[]} containerAriaLabel="Message alerts" />
    </>
  )
}
