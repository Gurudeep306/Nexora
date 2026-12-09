/*
  "Go deeper" and the module lab (phase P46), on the pilot lesson 02-01 and
  a sample Module 2 lab. The answers are really checked: the choice and the
  number here, the handler by running it in the Sandbox, and the lab's
  visible test in jsrun. Nothing is recorded from this page, and the lab's
  "Submit for judging" asks the real server, which has no Module 2 lab yet
  and says so.
*/
import { useMemo } from 'react'
import { GoDeeper } from '@/engineering/player/GoDeeper'
import { LabPanel } from '@/engineering/player/LabPanel'
import { translator } from '@/engineering/i18n'
import { Sandbox } from '@/engineering/engines/sandbox/engine'
import type { DeeperEngines } from '@/engineering/lesson/deeper'
import { DEEPER_BLOCKS, DEEPER_PART, DEEPER_RUNS, DEEPER_SOURCES, LAB_BLOCKS, LAB_LIMITS, LAB_STARTER, LAB_VISIBLE } from '../deeper-data'

export function DeeperScreen() {
  const t = useMemo(() => translator('en'), [])
  const engines = useMemo<DeeperEngines>(() => ({ sandbox: (o) => Sandbox.app(o) }), [])
  return (
    <div className="grid gap-8 py-4" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <p className="ep-sample">Sample: the pilot lesson's Go deeper layer and a sample Module 2 lab.</p>
      <GoDeeper
        lessonId="02-01"
        deeper={DEEPER_PART}
        blocks={DEEPER_BLOCKS}
        sources={DEEPER_SOURCES}
        t={t}
        runs={DEEPER_RUNS}
        engines={engines}
        record={async () => {}}
        defaultOpen
      />
      <LabPanel module="02-http" t={t} blocks={LAB_BLOCKS} starter={LAB_STARTER} visible={LAB_VISIBLE} limits={LAB_LIMITS} />
    </div>
  )
}
