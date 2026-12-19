/*
  Nexora Ink: show a loading fallback only when waiting is noticeable
  (docs/redesign/01 §11.32; research/10 §2.5). The fallback appears after
  `ms` (200) and, once shown, stays at least `min` (400) so it never blinks.
  Warm-cache data that arrives in time shows no skeleton at all.

    <Delayed loading={!data} fallback={<Skeleton className="h-6 w-40" />}>{…}</Delayed>
*/
import type { ReactNode } from "react"
import { useDelayedFlag } from "@/lib/useDelayedFlag"

function Delayed({
  loading,
  fallback,
  children,
  ms = 200,
  min = 400,
}: {
  loading: boolean
  fallback: ReactNode
  children?: ReactNode
  ms?: number
  min?: number
}) {
  const show = useDelayedFlag(loading, ms, min)
  if (show) return <>{fallback}</>
  if (loading) return null
  return <>{children}</>
}

export { Delayed }
