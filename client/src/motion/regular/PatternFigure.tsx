/*
  Nexora Motion, regular or not: the figure a lesson shows (:::pattern). The
  reader changes the language, the number or the string, and the same rules
  that drew the first picture work out the next one. Play, keys, speed and the
  scrubber are the library's Figure shell; the controls are the automata ones.
*/
import { useMemo, useState } from 'react'
import { Figure } from '../Figure.tsx'
import type { Lesson } from '../model.ts'
import { RunRow } from '../automata/RunRow.tsx'
import type { Machine } from '../automata/machine.ts'
import { ENDLESS, FORMS, METERS, SIEVES, SOURCES, type PatternFrame } from './frames.ts'
import { PatternStage } from './PatternStage.tsx'
import { languageOf } from './rules.ts'
import { BINS, framesOf, GAME, GRID, TILES, mostP, needsWord, symbolsOf, type PatternSpec, type Scene } from './spec.ts'
import { Choice, Stepper } from './Controls.tsx'
import { CutTask } from './CutTask.tsx'
import { SeparateTask } from './SeparateTask.tsx'
import { SortTask } from './SortTask.tsx'
import './pattern.css'

const asLesson = (title: string, frames: PatternFrame[]): Lesson => ({
  id: title,
  eyebrow: '',
  title,
  frames: frames.map((f) => ({ structures: [], blocks: {}, links: {}, pointers: [], vars: {}, note: { title: f.title, text: f.text, result: f.result } })),
})

export function PatternFigure({ spec }: { spec: PatternSpec }) {
  if ('task' in spec) return spec.task === 'cut' ? <CutTask p={spec.p} /> : spec.task === 'separate' ? <SeparateTask rounds={spec.rounds} /> : <SortTask items={spec.items} />
  return <Shown spec={spec} />
}

/** Scenes whose finished picture says more than their start open on the last step. */
const RESTS_AT_END: Scene['scene'][] = ['pile', 'edit', 'limit', 'meter', 'band', 'pair', 'numbers', 'swallow', 'game', 'survive', 'bins', 'grid', 'lengths', 'sieve', 'mix', 'tiles', 'endless', 'rows', 'line', 'follows']

function Shown({ spec }: { spec: PatternSpec & Scene }) {
  const [scene, setScene] = useState<Scene>(spec)
  const symbols = symbolsOf(scene)
  const own = scene === spec || !('source' in scene)
  const tries = scene.scene === 'edit' && scene.op === 'half' ? SOURCES[scene.source].tries : (spec.tries ?? [])
  const [typed, setTyped] = useState<string | null>(null)
  const word = typed !== null && [...typed].every((c) => symbols.includes(c)) ? typed : needsWord(scene) ? (tries[0] ?? '') : ''
  const [asked, setAsked] = useState(false)
  const frames = useMemo(() => framesOf(scene, word), [scene, word])
  const lesson = useMemo(() => asLesson(spec.title, frames), [spec.title, frames])
  const reader: Machine = { alphabet: symbols, states: [], start: '', accept: [], delta: {} }
  const change = (s: Scene) => {
    setAsked(false)
    if (!own || ('source' in s && s.source !== (scene as { source?: string }).source)) setTyped(null)
    setScene(s)
  }
  return (
    <div className="am nm rg">
      <Vary scene={scene} onChange={change} />
      {symbols.length > 0 && (
        <RunRow
          machine={reader}
          tries={tries}
          word={word}
          onRun={(w) => {
            setAsked(true)
            setTyped(w)
          }}
        />
      )}
      <Figure
        lesson={lesson}
        caption={scene.scene === 'edit' && scene.op === 'repeat' ? '' : (spec.hint ?? '')}
        width="wide"
        start={RESTS_AT_END.includes(scene.scene) ? frames.length - 1 : 0}
        autoplay={asked && needsWord(scene)}
        draw={(s) => <PatternStage frames={frames} index={s.step} speed={s.speed} still={s.paused} label={s.label} onSettled={s.onSettled} />}
      />
    </div>
  )
}

const named = <T extends string>(ids: readonly T[], name: (id: T) => string) => ids.map((id): [T, string] => [id, name(id)])

/** The knobs of a scene. Every value they reach is drawable. */
function Vary({ scene: s, onChange }: { scene: Scene; onChange: (s: Scene) => void }) {
  const row = (() => {
    switch (s.scene) {
      case 'pile':
        return <Choice label="The pieces" value={s.pieces} options={[['anbn', '{aⁿbⁿ} for each n'], ['an', '{aⁿ} for each n']]} onChange={(pieces) => onChange({ ...s, pieces })} />
      case 'plate':
        return <Choice label="The operation" value={s.op} options={[['union', 'Union'], ['intersection', 'Intersection']]} onChange={(op) => onChange({ ...s, op })} />
      case 'edit':
        return (
          <>
            <Choice label="The operation" value={s.op} options={[['prefix', 'Prefix'], ['suffix', 'Suffix'], ['reversal', 'Reversal'], ['half', 'Half'], ['repeat', 'Repeat']]} onChange={(op) => onChange({ ...s, op })} />
            <Choice label="The language L" value={s.source} options={named(Object.keys(SOURCES) as (keyof typeof SOURCES)[], (k) => SOURCES[k].name)} onChange={(source) => onChange({ ...s, source })} />
          </>
        )
      case 'limit':
        return <Stepper label="n is at most" value={s.most} min={1} max={3} onChange={(most) => onChange({ ...s, most })} />
      case 'meter':
        return (
          <>
            <Choice label="The language" value={s.meter} options={named(Object.keys(METERS) as (keyof typeof METERS)[], (k) => METERS[k].name)} onChange={(meter) => onChange({ ...s, meter })} />
            <Stepper label="States" value={s.room} min={2} max={6} onChange={(room) => onChange({ ...s, room })} />
          </>
        )
      case 'swallow':
        return <Choice label="The form" value={s.form} options={named(Object.keys(FORMS) as (keyof typeof FORMS)[], (k) => FORMS[k].name)} onChange={(form) => onChange({ ...s, form })} />
      case 'pair':
        return <Choice label="The two patterns" value={s.pair} options={[['110,011', '110 and 011'], ['10,01', '10 and 01'], ['000,111', '000 and 111']]} onChange={(pair) => onChange({ ...s, pair })} />
      case 'numbers':
        return <Choice label="The numbers" value={s.numbers} options={[['powers', 'Powers of 2'], ['threes', 'Multiples of 3']]} onChange={(numbers) => onChange({ ...s, numbers })} />
      case 'game':
        return (
          <>
            <Choice label="The language" value={s.language} options={named(GAME, (k) => languageOf(k).name)} onChange={(language) => onChange({ ...s, language, p: Math.min(s.p, mostP(language)) })} />
            <Stepper label="p" value={s.p} min={2} max={mostP(s.language)} onChange={(p) => onChange({ ...s, p })} />
          </>
        )
      case 'lengths': {
        const [a, b] = s.loops
        return (
          <>
            <Stepper label="p" value={s.p} min={1} max={10} onChange={(p) => onChange({ ...s, p })} />
            <Stepper label={`${b.letter}’s start at`} value={b.first} min={1} max={8} onChange={(first) => onChange({ ...s, loops: [a, { ...b, first }] })} />
            <Stepper label={`${b.letter} loop`} value={b.loop} min={1} max={8} onChange={(loop) => onChange({ ...s, loops: [a, { ...b, loop }] })} />
          </>
        )
      }
      case 'bins':
        return <Choice label="The language" value={s.language} options={named(BINS, (k) => languageOf(k).name)} onChange={(language) => onChange({ ...s, language })} />
      case 'grid':
        return <Choice label="The language" value={s.language} options={named(GRID, (k) => languageOf(k).name)} onChange={(language) => onChange({ ...s, language })} />
      case 'sieve':
        return <Choice label="The language" value={s.hard} options={named(Object.keys(SIEVES) as (keyof typeof SIEVES)[], (k) => SIEVES[k].name)} onChange={(hard) => onChange({ ...s, hard })} />
      case 'mix':
        return <Choice label="The operation" value={s.op} options={[['union', 'Union'], ['intersection', 'Intersection'], ['cover', 'Two halves'], ['product', 'Concatenation'], ['star', 'Star']]} onChange={(op) => onChange({ ...s, op })} />
      case 'tiles':
        return <Choice label="The lengths" value={s.lengths} options={named(TILES, (k) => k.replaceAll(',', ', '))} onChange={(lengths) => onChange({ ...s, lengths })} />
      case 'letters':
        return <Choice label="The operation" value={s.op} options={[['image', 'Replace letters'], ['preimage', 'Replace backwards'], ['quotient', 'Cut off an ending']]} onChange={(op) => onChange({ ...s, op })} />
      case 'endless':
        return <Choice label="The machine" value={s.loop} options={named(Object.keys(ENDLESS) as (keyof typeof ENDLESS)[], (k) => ENDLESS[k].name)} onChange={(loop) => onChange({ ...s, loop })} />
      default:
        return null
    }
  })()
  return row && <div className="am-vary rg-vary">{row}</div>
}
