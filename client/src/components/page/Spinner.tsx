/*
  The spinner (docs/redesign/02-shell.md §21.1; kit part components/sc/spinner.tsx,
  shadcn/ui MIT, Ink: a 270° arc at 1.5px turning every 700 ms). A busy control
  keeps its label and adds the spinner only after 150 ms (Vercel's guidelines),
  so quick work never flashes one.

    <Button disabled={busy}><BusySpinner busy={busy} />Save</Button>
*/
import { Spinner } from '@/components/sc/spinner'
import { useDelayedFlag } from '@/lib/useDelayedFlag'

export { Spinner }

export function BusySpinner({ busy, delay = 150, className }: { busy: boolean; delay?: number; className?: string }) {
  const shown = useDelayedFlag(busy, delay, 400)
  return shown ? <Spinner className={className} /> : null
}
