import '../algorithms'
import { getAlgorithm } from '../engine/registry'
import { VizPlayer } from '../engine/VizPlayer'
import { useTopic } from './useTopic'

/**
 * The animation of a judged problem's algorithm, under its editorial on the
 * Solve page (docs/dsa/LESSON-FORMAT.md §7). It loads the problem's chapter so
 * the chapter's animations are registered, then plays the named one on the
 * problem's own example when the problem gives one.
 */
export default function ProblemViz({ topic, algo, input }: { topic: string; algo: string; input?: Record<string, string> }) {
  const { topic: loaded, error } = useTopic(topic)
  const a = getAlgorithm(algo)
  if (!a) {
    if (error) return <p className="text-xs text-foreground-faint">The animation could not load.</p>
    return loaded ? null : <div className="h-48 animate-pulse rounded-xl bg-surface-2" aria-busy="true" aria-label="Loading the animation" />
  }
  return (
    <figure className="nr-figure m-0">
      <figcaption className="nr-figure-label">See the algorithm run</figcaption>
      <VizPlayer algo={a} initial={input} />
    </figure>
  )
}
