/* /kit: content parts (docs/redesign/01 §11.34–11.40). */
import { Bar, BarChart, CartesianGrid, Cell as BarCell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/sc/button'
import { CodeBlock, InlineCode } from '@/components/sc/code-block'
import { Callout } from '@/components/sc/callout'
import { Sidenote } from '@/components/sc/sidenote'
import { Figure, FigureCounter } from '@/components/sc/figure'
import { ChartFrame } from '@/components/sc/chart-frame'
import { StatLine } from '@/components/sc/stat'
import { RowItem, RowList, Surface } from '@/components/sc/surface'
import { PersonAvatar } from '@/components/sc/avatar'
import { ScrollArea } from '@/components/sc/scroll-area'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/sc/resizable'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/sc/accordion'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { InkLine } from '@/components/ink/InkLine'
import { BookOpen, FileText } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { lazy, Suspense, useState } from 'react'
import { Segmented } from '@/components/sc/segmented'
import { CODE_LANGS, SAMPLES, type SampleLang } from './codeSamples'
import { Cell, Demo, KitSection, StateGrid, useKitMode } from '../kit'

const BINARY = `#include <vector>
using namespace std;

// Returns the index of x in a sorted array, or -1.
int find(const vector<int>& a, int x) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`

const LONG = Array.from({ length: 40 }, (_, i) => `print("line ${i + 1}", ${i * i})`).join('\n')

const DIFF = `def total(xs):
-    s = 0
-    for x in xs: s = s + x
-    return s
+    return sum(xs)`

export function CodeSection() {
  return (
    <KitSection title="Code block" intro="Code to read and copy. Scrolls inside itself, never the page." source="Our part; Nexora Ink code roles (01 §12.1, Alabaster and Vesper rules, MIT). Colours from Shiki 4.6.1 (MIT), drawn first by our small tokenizer.">
      <Demo title="C++ with a highlighted line and a file name">
        <CodeBlock code={BINARY} lang="cpp" filename="binary_search.cpp" highlight={[8]} />
      </Demo>
      <Demo title="Focus mode">
        <CodeBlock code={BINARY} lang="cpp" highlight={[9, 10]} focus lineNumbers={false} />
      </Demo>
      <Demo title="Diff">
        <CodeBlock code={DIFF} lang="python" diff />
      </Demo>
      <Demo title="Long code folds">
        <CodeBlock code={LONG} lang="python" filename="squares.py" />
      </Demo>
      <Demo title="Inline code">
        <p className="kit-p">
          Call <InlineCode>lower_bound</InlineCode> on a sorted vector.
        </p>
      </Demo>
    </KitSection>
  )
}

export function CalloutSection() {
  return (
    <KitSection title="Callout" intro="A note, warning or pitfall inside reading text." source="Our part on the kit's tokens.">
      <div className="kit-stack">
        <Callout kind="note">The array must be sorted before you search it.</Callout>
        <Callout kind="tip">Write mid as lo + (hi − lo) / 2 to avoid overflow.</Callout>
        <Callout kind="warning">An off-by-one in hi loops forever.</Callout>
        <Callout kind="pitfall">Returning lo when the value is missing gives a wrong index.</Callout>
        <Callout kind="why" size="sm">
          Every comparison throws away half of the range that is left.
        </Callout>
      </div>
    </KitSection>
  )
}

export function SidenoteSection() {
  return (
    <KitSection title="Sidenote" intro="A margin note beside its line on wide screens; tap the number on narrow ones." source="After Tufte CSS (MIT).">
      <p className="t-read kit-read">
        Binary search halves the range at every step
        <Sidenote n={1}>Knuth notes that the first published binary search appeared in 1946, and the first correct one only in 1962.</Sidenote>, so a million items need about twenty comparisons.
      </p>
    </KitSection>
  )
}

export function FigureSection() {
  return (
    <KitSection title="Figure" intro="A picture or an animation captioned like a textbook." source="Our part (D29, research/12 §3.1).">
      <FigureCounter chapter={3}>
        <Figure caption="Binary search, step 4 of 9. The range has shrunk to two items." width="medium" ratio="16 / 7">
          <div className="kit-figure-art" aria-hidden="true">
            {[2, 5, 8, 12, 16, 23, 38, 56, 72, 91].map((v, i) => (
              <span key={v} data-on={i === 5 || i === 6 || undefined}>
                {v}
              </span>
            ))}
          </div>
        </Figure>
        <Figure caption="The ink line under the current step." width="small" ratio="4 / 1">
          <div className="kit-figure-line">
            <InkLine length="80%" stop="end" />
          </div>
        </Figure>
      </FigureCounter>
    </KitSection>
  )
}

const WEEK = [
  { day: 'Mon', solved: 4 },
  { day: 'Tue', solved: 6 },
  { day: 'Wed', solved: 2 },
  { day: 'Thu', solved: 7 },
  { day: 'Fri', solved: 5 },
  { day: 'Sat', solved: 9 },
  { day: 'Sun', solved: 3 },
]

export function ChartSection() {
  return (
    <KitSection title="Chart frame" intro="A title, the value, the change in words, the chart, and Show as table." source="Our part; chart by Recharts (MIT) in greys, link colour for “now”.">
      <div className="kit-chart">
        <ChartFrame
          as="h2"
          title="Problems solved this week"
          value="36"
          delta={8}
          summary="Problems solved per day this week; Saturday was the most with 9."
          table={{
            columns: [
              { key: 'day', label: 'Day' },
              { key: 'solved', label: 'Solved', numeric: true },
            ],
            rows: WEEK,
          }}
        >
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={WEEK} margin={{ top: 4, right: 0, bottom: 0, left: -24 }}>
              <CartesianGrid vertical={false} className="kit-chart-grid" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} className="kit-chart-axis" />
              <YAxis tickLine={false} axisLine={false} width={48} className="kit-chart-axis" allowDecimals={false} />
              <Bar dataKey="solved" radius={[2, 2, 0, 0]} isAnimationActive={false}>
                {WEEK.map((d) => (
                  <BarCell key={d.day} className={d.day === 'Sun' ? 'kit-bar-now' : 'kit-bar'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>
    </KitSection>
  )
}

export function StatSection() {
  return (
    <KitSection title="Stat line" intro="One row of plain facts. No boxes, icons or colours." source="Our part (D26).">
      <StatLine
        label="Your numbers"
        items={[
          { label: 'Solved', value: '214' },
          { label: 'Rating', value: '1,482', note: '?' },
          { label: 'Active', value: '5 of the last 7 days' },
        ]}
      />
    </KitSection>
  )
}

export function SurfaceSection() {
  return (
    <KitSection title="Surface, rows and layout" intro="One level of surface; lists are rows; native scrolling; resizable panes; folds." source="shadcn/ui card, item, scroll-area, resizable (react-resizable-panels, MIT), accordion, collapsible (MIT); sc/surface.tsx.">
      <StateGrid min={300}>
        <Cell label="Surface with rows">
          <Surface>
            <RowList label="Recent lessons">
              <RowItem leading={<Icon icon={BookOpen} size={20} />} meta="12 min">
                Binary search
              </RowItem>
              <RowItem leading={<Icon icon={FileText} size={20} />} meta="8 min">
                Process states
              </RowItem>
              <RowItem leading={<PersonAvatar name="Asha Rao" id={1} size="sm" decorative />} meta="2 h ago">
                Asha Rao
              </RowItem>
            </RowList>
          </Surface>
        </Cell>
        <Cell label="Well">
          <Surface well>A well holds inputs or code inside a page.</Surface>
        </Cell>
        <Cell label="Compact rows">
          <RowList density="compact" label="Topics">
            <RowItem meta="42">Arrays</RowItem>
            <RowItem meta="18">Graphs</RowItem>
            <RowItem meta="7">Tries</RowItem>
          </RowList>
        </Cell>
        <Cell label="Scroll area">
          <ScrollArea className="kit-scroll">
            {Array.from({ length: 20 }, (_, i) => (
              <p key={i} className="kit-p">
                Message {i + 1}
              </p>
            ))}
          </ScrollArea>
        </Cell>
      </StateGrid>
      <Demo title="Resizable panes">
        <div className="kit-resizable">
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel defaultSize="40%">
              <div className="kit-pane">Problem</div>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize between problem and editor" />
            <ResizablePanel defaultSize="60%">
              <div className="kit-pane">Editor</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </Demo>
      <Demo title="Accordion and collapsible">
        <Accordion>
          <AccordionItem value="a">
            <AccordionTrigger>What is a pivot?</AccordionTrigger>
            <AccordionContent>The value quicksort splits the array around.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>Why is quicksort fast on average?</AccordionTrigger>
            <AccordionContent>Each split is close to even, so the depth stays near log n.</AccordionContent>
          </AccordionItem>
        </Accordion>
        <Collapsible>
          <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>Show the proof</CollapsibleTrigger>
          <CollapsibleContent>
            <p className="kit-p">The expected number of comparisons is 2n ln n, about 1.39 n log₂ n.</p>
          </CollapsibleContent>
        </Collapsible>
      </Demo>
    </KitSection>
  )
}

const LANG_LABEL: Record<SampleLang, string> = { cpp: 'C++', java: 'Java', python: 'Python', js: 'JavaScript', c: 'C', go: 'Go', rust: 'Rust' }
const MonacoPane = lazy(() => import('./codeThemePanes').then((m) => ({ default: m.MonacoPane })))
const CodeMirrorPane = lazy(() => import('./codeThemePanes').then((m) => ({ default: m.CodeMirrorPane })))

export function CodeThemeSection() {
  const [lang, setLang] = useState<SampleLang>('cpp')
  const mode = useKitMode()
  const code = SAMPLES[lang]
  return (
    <KitSection
      title="Code theme"
      intro="One code theme everywhere: text, a keyword grey, a quiet grey and one colour for constants; definitions bold, comments italic."
      source="Our theme from Alabaster and Vesper's rules (MIT, values only). Shiki 4.6.1 (MIT) in a worker; Monaco (MIT); CodeMirror 6 and its language packages (MIT)."
    >
      <Segmented label="Language" value={lang} onValueChange={setLang} options={CODE_LANGS.map((l) => ({ value: l, label: LANG_LABEL[l] }))} />
      <div className="kit-code-compare">
        <Demo title="Shiki (reading pages)">
          <CodeBlock code={code} lang={lang} />
        </Demo>
        <Demo title="Monaco (desktop editor)">
          <Suspense fallback={<p className="kit-p">Loading the editor…</p>}>
            <MonacoPane code={code} lang={lang} mode={mode} />
          </Suspense>
        </Demo>
        <Demo title="CodeMirror (phone editor)">
          <Suspense fallback={<p className="kit-p">Loading the editor…</p>}>
            <CodeMirrorPane code={code} lang={lang} mode={mode} />
          </Suspense>
        </Demo>
      </div>
    </KitSection>
  )
}
