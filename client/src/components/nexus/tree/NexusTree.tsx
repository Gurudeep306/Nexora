import { useEffect, useLayoutEffect, useRef } from 'react'
import { mountNexusTree, type TreeCallbacks, type TreeData, type TreeHandle } from './engine'
import './nexus-tree.css'

/**
 * The Nexus tree on /nexus: all of computer science, field → subject →
 * chapter → topic. The drawing is done by engine.ts; this mounts it, keeps
 * it fed with fresh data and passes clicks back to the page.
 */
export function NexusTree({ data, onTopic, onSubject, onGoal, command }: { data: TreeData; onTopic: (key: string) => void; onSubject: (id: string) => void; onGoal: (id: string | null) => void; command?: string | null }) {
  const host = useRef<HTMLDivElement>(null)
  const handle = useRef<TreeHandle | null>(null)
  const cb = useRef<TreeCallbacks>({ openTopic: onTopic, openSubject: onSubject, setGoal: onGoal })
  useLayoutEffect(() => {
    cb.current = { openTopic: onTopic, openSubject: onSubject, setGoal: onGoal }
  })
  const first = useRef(data)

  useEffect(() => {
    if (!host.current) return
    const h = mountNexusTree(host.current, first.current, {
      openTopic: (k) => cb.current.openTopic(k),
      openSubject: (id) => cb.current.openSubject(id),
      setGoal: (id) => cb.current.setGoal(id),
    })
    handle.current = h
    return () => {
      h.destroy()
      handle.current = null
    }
  }, [])
  useEffect(() => {
    if (handle.current && data !== first.current) handle.current.update(data)
  }, [data])
  useEffect(() => {
    if (command) handle.current?.command(command)
  }, [command])

  return (
    <section aria-label="The tree of computer science">
      <div ref={host} />
      <div className="nxt-under">
        <p className="nxt-legend m-0" aria-label="Key">
          <span>
            <i className="ok" aria-hidden="true" />
            learned
          </span>
          <span>
            <i className="now" aria-hidden="true" />
            next for you
          </span>
          <span>
            <i className="due" aria-hidden="true" />
            due for review
          </span>
          <span>
            <i aria-hidden="true" />
            not started
          </span>
          <span>
            <s aria-hidden="true" />
            your path from the top
          </span>
        </p>
        <dl className="nxt-keys">
          <dt>
            <kbd>/</kbd>
          </dt>
          <dd>search</dd>
          <dt>
            <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd>
          </dt>
          <dd>move, open and close branches</dd>
          <dt>
            <kbd>Enter</kbd>
          </dt>
          <dd>details · double-click or <kbd>F</kbd> focuses a branch</dd>
          <dt>
            <kbd>Esc</kbd>
          </dt>
          <dd>close details, then back out</dd>
        </dl>
      </div>
    </section>
  )
}
