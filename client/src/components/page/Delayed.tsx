/*
  Show a loading picture only when waiting is noticeable (docs/redesign/02-shell.md
  §21.1; Vercel's design guidelines, https://vercel.com/design/guidelines):
  nothing for the first 200 ms, then the fallback, kept for at least 400 ms so it
  never flashes. Warm data from the useApi cache renders at once, with no skeleton.

    <Delayed loading={!data} fallback={<RowsSkeleton />}>{list}</Delayed>    a flag
    <Suspense fallback={<Delayed><PageSkeleton /></Delayed>}>…</Suspense>     a Suspense fallback

  The flag form is the kit's (components/sc/delayed.tsx); the wrapper form only
  waits before showing (a Suspense fallback is removed by React, so it has no minimum).
*/
import { useEffect, useState, type ReactNode } from 'react'
import { Delayed as DelayedFlag } from '@/components/sc/delayed'

type FlagProps = { loading: boolean; fallback: ReactNode; children?: ReactNode; ms?: number; min?: number }
type WrapProps = { loading?: undefined; fallback?: undefined; children: ReactNode; ms?: number; min?: undefined }

export function Delayed(props: FlagProps | WrapProps) {
  if (props.loading !== undefined) return <DelayedFlag {...(props as FlagProps)} />
  return <AfterDelay ms={props.ms ?? 200}>{props.children}</AfterDelay>
}

function AfterDelay({ ms, children }: { ms: number; children: ReactNode }) {
  const [shown, setShown] = useState(ms <= 0)
  useEffect(() => {
    if (ms <= 0) return
    const id = window.setTimeout(() => setShown(true), ms)
    return () => window.clearTimeout(id)
  }, [ms])
  return shown ? <>{children}</> : null
}
