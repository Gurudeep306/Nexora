/* /kit: tokens, type, space, radii, lines, shadows, motion, icons and the
   signature (docs/redesign/01 §3, §6, §8, §9; 00 §3). Numbers come from
   theme/ink.ts, so the gallery can never disagree with the CSS. */
import { useState } from 'react'
import { INK, INK_VAR, type InkColours } from '@/theme/ink'
import { contrast, formatOklch, hexToOklch } from '@/theme/color'
import { Button } from '@/components/sc/button'
import { InkLine } from '@/components/ink/InkLine'
import { NavUnderline } from '@/components/ink/NavUnderline'
import { ProgressRule } from '@/components/ink/ProgressRule'
import { StepTrace } from '@/components/ink/StepTrace'
import { Stop } from '@/components/ink/Stop'
import { PenWrite } from '@/components/ink/PenWrite'
import { LineIcon } from '@/icons/line/LineIcon'
import { LINE_ICON_NAMES } from '@/icons/line/data'
import { Icon } from '@/components/icon/Icon'
import { BookOpen, Check, ChevronRight, CircleAlert, Copy, Search, Settings, X } from '@/components/icon/lucide'
import { Cell, Demo, KitSection, Note, Row, StateGrid, useKitMode } from '../kit'


const TEXT_TOKENS: (keyof InkColours)[] = ['text', 'text2', 'text3', 'link', 'ok', 'warn', 'err']
const SURFACES: (keyof InkColours)[] = ['bg', 'surface1', 'surface2', 'surface3']

export function TokensSection() {
  const mode = useKitMode()
  const c = INK[mode]
  const keys = Object.keys(INK_VAR) as (keyof InkColours)[]
  return (
    <KitSection title="Colour tokens" intro={`Every token in ${mode === 'dark' ? 'Ink night' : 'Paper'}, with its hex, OKLCH and contrast on each surface.`} source="docs/redesign/00-decisions.md §3; values from theme/ink.ts.">
      <div className="kit-swatches">
        {keys.map((k) => (
          <div key={k} className="kit-swatch">
            <span className="kit-swatch-chip" style={{ backgroundColor: `var(${INK_VAR[k]})` }} aria-hidden="true" />
            <span className="kit-swatch-name">{INK_VAR[k]}</span>
            <span className="kit-swatch-hex t-num">{c[k]}</span>
            <span className="kit-swatch-oklch t-num">oklch({formatOklch(hexToOklch(c[k]))})</span>
          </div>
        ))}
      </div>
      <Demo title="Contrast of text on every surface (4.5:1 needed; 3:1 for --edge)">
        {/* Scrolls inside itself on narrow screens, never the page (01 §11.27). */}
        <div className="kit-table-scroll" data-scroll="panel" tabIndex={0} role="region" aria-label="Contrast of each text colour on each surface">
        <table className="kit-contrast">
          <thead>
            <tr>
              <th scope="col">Token</th>
              {SURFACES.map((s) => (
                <th key={s} scope="col">
                  {INK_VAR[s]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...TEXT_TOKENS, 'edge' as const].map((t) => (
              <tr key={t}>
                <th scope="row">{INK_VAR[t]}</th>
                {SURFACES.map((s) => {
                  const r = contrast(hexToOklch(c[t]), hexToOklch(c[s]))
                  const need = t === 'edge' ? 3 : 4.5
                  return (
                    <td key={s} className="t-num" data-fail={r < need || undefined}>
                      {r.toFixed(1)}
                      {r < need ? ' fails' : ''}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Demo>
    </KitSection>
  )
}

const TYPE_ROLES: [string, string, string][] = [
  ['t-display', 'Display (landing, sign-in, 404 only)', 'Every idea, step by step'],
  ['t-h1', 'H1 · page title', 'Past questions'],
  ['t-h1-read', 'H1 read · lesson title', 'Why binary search halves the range'],
  ['t-h2', 'H2 · section', 'Practice by subject'],
  ['t-h3', 'H3 · sub-section', 'Operating systems'],
  ['t-h4', 'H4 · card and dialog titles', 'Rename board page'],
  ['t-ui', 'UI · body of the tool', 'Solve one problem a day to keep your plan.'],
  ['t-read', 'Read · lessons and notes', 'A sorted array lets us throw away half of what is left after every comparison.'],
  ['t-sm', 'Small · controls, meta rows', 'Updated 2 h ago · 214 solved'],
  ['t-cap', 'Caption · help text', 'Shown on your profile.'],
  ['t-code', 'Code', 'int mid = lo + (hi - lo) / 2;'],
]

export function TypeSection() {
  return (
    <KitSection title="Type" intro="Inter for the tool, Newsreader for reading, JetBrains Mono for code. Sentence case; at most three sizes per screen." source="01 §3.3 and §5; D6–D9, D18.">
      <div className="kit-type">
        {TYPE_ROLES.map(([cls, role, sample]) => (
          <div key={cls} className="kit-type-row">
            <span className="kit-type-role">
              .{cls} <span className="kit-muted">{role}</span>
            </span>
            <span className={cls}>{sample}</span>
          </div>
        ))}
        <div className="kit-type-row">
          <span className="kit-type-role">
            .t-num <span className="kit-muted">tabular figures</span>
          </span>
          <span className="t-ui t-num">1,111 · 8,888 · 12:04</span>
        </div>
      </div>
    </KitSection>
  )
}

const SPACE = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]

export function SpaceSection() {
  return (
    <KitSection title="Space" intro="A 4px baseline. Use the steps, nothing in between." source="D17; --s1 … --s10.">
      <div className="kit-ruler">
        {SPACE.map((px, i) => (
          <div key={px} className="kit-ruler-row">
            <span className="kit-ruler-name t-num">--s{i + 1}</span>
            <span className="kit-ruler-bar" style={{ inlineSize: px }} aria-hidden="true" />
            <span className="kit-muted t-num">{px}px</span>
          </div>
        ))}
      </div>
    </KitSection>
  )
}

export function RadiiSection() {
  const r: [string, string][] = [
    ['--r-xs', '4 · chips, tags, inline code'],
    ['--r-sm', '8 · buttons, fields, cards'],
    ['--r-md', '12 · sheets, dialogs, popovers'],
    ['--r-full', 'full · avatars and the stop only'],
  ]
  return (
    <KitSection title="Radii" intro="Four radii. No pill buttons." source="D15.">
      <Row>
        {r.map(([v, label]) => (
          <div key={v} className="kit-radius">
            <span className="kit-radius-box" style={{ borderRadius: `var(${v})` }} aria-hidden="true" />
            <span className="kit-swatch-name">{v}</span>
            <span className="kit-muted">{label}</span>
          </div>
        ))}
      </Row>
    </KitSection>
  )
}

export function LinesSection() {
  return (
    <KitSection title="Lines" intro="A hairline between rows; the 1.5px ink line; the 6px stop; the 2px focus ring." source="D16.">
      <StateGrid min={220}>
        <Cell label="Hairline (rows only)">
          <div className="kit-hairline" />
        </Cell>
        <Cell label="Ink line">
          <InkLine length="100%" />
        </Cell>
        <Cell label="Ink line ending in the stop">
          <InkLine length="100%" stop="end" />
        </Cell>
        <Cell label="The stop, ui and display">
          <Row>
            <Stop />
            <Stop size="display" label="Done" />
          </Row>
        </Cell>
        <Cell label="Focus ring">
          <span className="kit-focus-demo">Focused</span>
        </Cell>
      </StateGrid>
    </KitSection>
  )
}

export function ShadowsSection() {
  return (
    <KitSection title="Surfaces and shadows" intro="Flat. In light, white with one soft shadow; in dark, a lighter step and no shadow." source="D12, D13.">
      <div className="kit-surfaces">
        {(['--surface-1', '--surface-2', '--surface-3'] as const).map((s, i) => (
          <div key={s} className="kit-surface-demo" style={{ backgroundColor: `var(${s})`, boxShadow: i === 0 ? 'var(--shadow-1)' : i === 2 ? 'var(--shadow-float)' : 'none' }}>
            <span className="kit-swatch-name">{s}</span>
            <span className="kit-muted">{i === 0 ? 'cards, panels (--shadow-1)' : i === 1 ? 'wells, inputs' : 'menus, dialogs (--shadow-float)'}</span>
          </div>
        ))}
      </div>
    </KitSection>
  )
}

const MOTIONS: [string, string, string][] = [
  ['Press', 'var(--d-press)', 'var(--ease-enter)'],
  ['Hover', 'var(--d-hover)', 'var(--ease-hover)'],
  ['Menu', 'var(--d-menu)', 'var(--ease-enter)'],
  ['Dialog', 'var(--d-dialog)', 'var(--ease-enter)'],
  ['Sheet', 'var(--d-sheet)', 'var(--ease-sheet)'],
]

export function MotionSection() {
  const [run, setRun] = useState<string | null>(null)
  return (
    <KitSection title="Motion" intro="Purpose only: where something came from, what changed. Ease-out to enter, no bounce." source="D19; lib/inkMotion.ts mirrors these.">
      <div className="kit-motion">
        {MOTIONS.map(([name, d, e]) => (
          <div key={name} className="kit-motion-row">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setRun(null)
                requestAnimationFrame(() => setRun(name))
              }}
            >
              Play {name.toLowerCase()}
            </Button>
            <div className="kit-motion-track">
              <span className="kit-motion-square" data-run={run === name || undefined} style={{ transitionDuration: d, transitionTimingFunction: e }} />
            </div>
            <span className="kit-muted t-num">
              {name} · {d.replace('var(', '').replace(')', '')}
            </span>
          </div>
        ))}
      </div>
      <Note>Pages never animate like this; these squares only show each duration and curve. With reduced motion everything here is still.</Note>
    </KitSection>
  )
}

export function IconsSection() {
  return (
    <KitSection title="Icons" intro="Lucide through one wrapper, 1.5px at 16 and 20px; plus our own Nexora Line icons for the main sections." source="Lucide (ISC) via components/icon/lucide.ts; icons/line (ours).">
      <Demo title="Lucide at 16 and 20">
        <Row>
          {[Search, Settings, BookOpen, Copy, Check, X, ChevronRight, CircleAlert].map((I, i) => (
            <span key={i} className="kit-icon-pair">
              <Icon icon={I} size={16} />
              <Icon icon={I} size={20} />
            </span>
          ))}
        </Row>
      </Demo>
      <Demo title="Nexora Line: rest and current">
        <div className="kit-line-icons">
          {LINE_ICON_NAMES.map((n) => (
            <span key={n} className="kit-line-icon">
              <LineIcon line={n} />
              <LineIcon line={n} current />
              <span className="kit-muted">{n}</span>
            </span>
          ))}
        </div>
      </Demo>
    </KitSection>
  )
}

export function SignatureSection() {
  const [step, setStep] = useState(2)
  const [pen, setPen] = useState(0)
  return (
    <KitSection title="Signature" intro="The ink line and the stop mark where you are, this step and done. The pen writes only in three moments." source="01 §9; components/ink.">
      <Demo title="Nav underline">
        <Row>
          <NavUnderline active>Courses</NavUnderline>
          <NavUnderline>Practice</NavUnderline>
          <NavUnderline variant="tab" active>
            Lessons
          </NavUnderline>
          <NavUnderline variant="tab">Questions</NavUnderline>
        </Row>
      </Demo>
      <Demo title="Progress rule at 0, 37 and 100%, and working">
        <div className="kit-stack">
          <ProgressRule value={0} max={40} unit="lessons" label="Empty" />
          <ProgressRule value={15} max={40} unit="lessons" label="Started" />
          <ProgressRule value={40} max={40} unit="lessons" label="Done" />
          <ProgressRule indeterminate label="Uploading" />
        </div>
      </Demo>
      <Demo title="Step trace">
        <StepTrace steps={['Profile', 'Goal', 'Subjects', 'Plan']} current={step} label="Set-up" />
        <Row>
          <Button size="sm" variant="secondary" onClick={() => setStep((s) => Math.max(0, s - 1))}>
            Back
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setStep((s) => Math.min(4, s + 1))}>
            Next
          </Button>
        </Row>
      </Demo>
      <Demo title="The pen (boot loader, first sign-in, a lesson earned)">
        <Row>
          <PenWrite key={pen} size={64} label="NexoraGuru" />
          <Button size="sm" variant="secondary" onClick={() => setPen((p) => p + 1)}>
            Write it again
          </Button>
        </Row>
      </Demo>
    </KitSection>
  )
}
