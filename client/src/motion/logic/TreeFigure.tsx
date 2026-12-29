/* A formula that can be switched: letters are switches at the bottom, and truth climbs from level to level to the top. */
import { useMemo, useState } from 'react'
import { classify, rows, show } from '../../gate/notes/labs/logicLogic.ts'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Own, Pick, TreeDrawing } from './kit.tsx'
import { reason, treeOf, valuesOf } from './rules/tree.ts'
import type { Of } from './spec.ts'
import { Worlds } from './Worlds.tsx'

const VERDICT = { tautology: 'True in every world: a tautology', contradiction: 'False in every world: a contradiction', contingency: 'True in some worlds, false in others' }
const LEVEL = 260

export function TreeFigure({ spec }: { spec: Of<'tree'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [own, setOwn] = useState<string | null>(null)
  const [at, setAt] = useState(0)
  const [node, setNode] = useState('')
  const item = own === null ? spec.items[which] : null
  const tree = useMemo(() => treeOf(own ?? spec.items[which].text), [own, spec, which])
  const all = useMemo(() => rows(tree.vars), [tree])
  const env = all[Math.min(at, all.length - 1)]
  const values = useMemo(() => valuesOf(tree, env), [tree, env])
  const box = usePlay(touched, 3000, () => setAt((i) => (i + 1) % all.length))
  const mine = (f: () => void) => { setTouched(true); f() }
  const flip = (v: string) => setAt(all.findIndex((e) => tree.vars.every((x) => e[x] === (x === v ? !env[x] : env[x]))))
  const here = tree.nodes.find((n) => n.id === node) ?? tree.nodes[0]
  const part = here.id !== ''
  const column = all.map((e) => valuesOf(tree, e).get(here.id)!)
  const kind = classify(column)
  const trues = column.filter(Boolean).length
  const said = tree.vars.filter((v) => item?.means?.[v]).map((v) => `${v}: “${item!.means![v]}” is ${env[v] ? 'true' : 'false'}.`).join(' ')
  const pick = (i: number) => mine(() => { setOwn(null); setWhich(i); setAt(0); setNode('') })

  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={{ title: `${show(here.f)} is ${values.get(here.id) ? 'true' : 'false'}.`, text: `${reason(here, (id) => values.get(id)!)} ${said}` }}
      facts={<><span>{VERDICT[kind]}</span><span>True in {trues} of {all.length} worlds</span></>}
      top={<>
        <Pick label="Formula" names={spec.items.map((i) => i.name)} now={own === null ? which : -1} onPick={pick} />
        <Own hint="Your own: ¬p ∨ q" label="Your own formula" use={(t) => { treeOf(t); mine(() => { setOwn(t); setAt(0); setNode('') }) }} />
      </>}>
      <Desk box={box} two>
        <div className="lg-stage">
          <div className="lg-formula">{tree.text}</div>
          <TreeDrawing tree={tree} look={(n) => ({ one: values.get(n.id), wait: n.up * LEVEL, tone: part && n.id === here.id ? 'pick' : undefined })}
            label={(n) => (n.f.k === 'var' ? `${n.sign} is ${env[n.sign] ? 'true' : 'false'}. Switch it.` : `${show(n.f)} is ${values.get(n.id) ? 'true' : 'false'}. Look at this part.`)}
            onTap={(n) => mine(() => (n.f.k === 'var' ? flip(n.sign) : setNode(n.id === node ? '' : n.id)))} />
        </div>
        <div className="lg-side">
          <div className="lg-head">{part ? <>Every world, for the part <b>{show(here.f)}</b></> : 'Every world there is'}</div>
          <Worlds vars={tree.vars} all={all} now={at} onPick={(i) => mine(() => setAt(i))} rows={[{ name: '=', label: show(here.f), values: column }]} />
          <div className="chip-tries lg-left">{part ? <button type="button" onClick={() => mine(() => setNode(''))}>Whole formula</button> : <span className="lg-note">Tap a letter to switch it, a sign to look at its part.</span>}</div>
        </div>
      </Desk>
    </Shell>
  )
}
