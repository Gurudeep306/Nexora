/* /kit: the shared learning parts (docs/redesign/03-learn.md §A). */
import { useRef, useState } from 'react'
import {
  ChapterFold,
  CheckQuestion,
  CoachPopover,
  EndBlock,
  HoverPreview,
  IndexRow,
  IndexRowSkeleton,
  PageStepper,
  ReadingLine,
  restartCoach,
  StateGlyph,
  TimeLeft,
  ToolRow,
  useRowKeys,
} from '@/components/learn-kit'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { BookOpen, Mic } from '@/components/icon/lucide'
import { Demo, KitSection } from '../kit'

const noop = () => {}

export function IndexRowSection() {
  const list = useRef<HTMLOListElement>(null)
  useRowKeys(list)
  return (
    <KitSection
      title="Index row"
      intro="One row in any contents list: number, title, one line, facts, state. Rows with hairlines, never cards. j and k move between rows; right click for Open, Open in new tab, Copy link."
      source="Our part (03 §A1) on the kit's context menu and hover card (Base UI, MIT)."
    >
      <Demo title="A chapter's lessons, in every state">
        <ol className="lk-index" ref={list}>
          <IndexRow n="1.1" title="What a process is" to="/kit#index-row" line="A program that is running, with its own memory." facts="14 min · 5 checks" state="done" />
          <IndexRow n="1.2" title="Process states, the PCB and context switching" to="/kit#index-row" line="One process, five states, and what the kernel saves." facts="22 min · 5 checks" state="current" stateFact="4 of 9 sections read" preview={() => <p className="t-sm">One process, five states, and what the kernel saves when it switches.</p>} />
          <IndexRow n="1.3" title="Threads" to="/kit#index-row" line="Many paths through one program, sharing its memory." facts="18 min · 4 checks" state="part" stateFact="2 of 7 sections read" onSave={noop} />
          <IndexRow n="1.4" title="Scheduling: first come first served, shortest job first, round robin and how a real kernel mixes them" to="/kit#index-row" line="Long titles wrap; they are never cut." facts="31 min · 5 checks" />
          <IndexRow n="1.5" title="Multilevel feedback queues" line="Not written yet." muted />
          <IndexRowSkeleton />
        </ol>
      </Demo>
      <Demo title="Explore rows: a quiet glyph and where it lives">
        <ol className="lk-index">
          <IndexRow glyph={<Icon icon={BookOpen} size={16} />} title="Courses" to="/kit#index-row" line="Every subject as a book of lessons." facts="Courses" />
          <IndexRow glyph={<Icon icon={Mic} size={16} />} title="Voice" onSelect={noop} line="Talk to the site in English or Hindi." facts="Top bar › Mic" />
        </ol>
      </Demo>
    </KitSection>
  )
}

export function StateGlyphSection() {
  return (
    <KitSection title="State glyph" intro="The one way to show a lesson's state. The stop appears only for “you are here”." source="Our Nexora Line glyphs (03 §A2).">
      <Demo title="Not started · started · finished · you are here">
        <div className="flex items-center gap-6">
          <StateGlyph state="none" />
          <StateGlyph state="part" fact="4 of 9 pages read" />
          <StateGlyph state="done" />
          <StateGlyph state="current" />
        </div>
      </Demo>
    </KitSection>
  )
}

export function ReadingLineSection() {
  return (
    <KitSection title="Reading line" intro="Where you are in a course, in one line, and its one primary. On a phone a Continue bar stays above the tab bar once the button scrolls away." source="Our part (03 §A3) on the kit's button and menu.">
      <Demo title="In progress">
        <ReadingLine done={12} total={36} next="Process states" nextMinutes={22} to="/kit#reading-line" sticky={false} more={[{ label: 'Search questions', onSelect: noop }, { label: 'Show map', onSelect: noop }]} />
      </Demo>
      <Demo title="Not started">
        <ReadingLine done={0} total={36} hours={18} to="/kit#reading-line" sticky={false} />
      </Demo>
      <Demo title="Finished">
        <ReadingLine done={36} total={36} sticky={false} finishedExtra={<a href="#reading-line">Review mistakes →</a>} />
      </Demo>
      <Demo title="Loading">
        <ReadingLine done={0} total={0} loading />
      </Demo>
    </KitSection>
  )
}

export function ChapterFoldSection() {
  return (
    <KitSection title="Chapter fold" intro="A chapter that folds its lessons. The one in progress starts open; each choice is remembered per subject." source="Our part (03 §A4) on the kit's collapsible (Base UI, MIT).">
      <Demo title="Three chapters">
        <div>
          <ChapterFold subject="kit" id="c1" n="1" title="Processes" done={9} total={9}>
            <ol className="lk-index">
              <IndexRow n="1.1" title="What a process is" to="/kit#chapter-fold" state="done" />
            </ol>
          </ChapterFold>
          <ChapterFold subject="kit" id="c2" n="2" title="Threads and concurrency" done={4} total={9} current>
            <ol className="lk-index">
              <IndexRow n="2.4" title="Race conditions" to="/kit#chapter-fold" state="current" facts="20 min" />
              <IndexRow n="2.5" title="Locks" to="/kit#chapter-fold" facts="18 min" />
            </ol>
          </ChapterFold>
          <ChapterFold subject="kit" id="c3" n="3" title="Deadlocks" done={0} total={0} writing>
            <ol className="lk-index">
              <IndexRow n="3.1" title="The four conditions" muted />
            </ol>
          </ChapterFold>
        </div>
      </Demo>
    </KitSection>
  )
}

export function ReaderToolsSection() {
  const [saved, setSaved] = useState(false)
  const [marking, setMarking] = useState(false)
  return (
    <KitSection title="Reader tools and pages" intro="The reader's tools as words, at most four in sight; the rest under ⋯ with their keys. Pages of a lesson: ‹ 3 / 24 ›." source="Our parts (03 §A5, §A6, §E15) on the kit's button, menu and popover.">
      <Demo title="Tool row">
        <ToolRow
          tools={[
            { id: 'listen', label: 'Listen', onSelect: noop, keys: 'r' },
            { id: 'highlight', label: 'Highlight', onSelect: () => setMarking((v) => !v), pressed: marking, keys: 'h', needsSignIn: true },
            { id: 'save', label: 'Save', onSelect: () => setSaved((v) => !v), pressed: saved, needsSignIn: true },
          ]}
          more={[
            { id: 'focus', label: 'Focus', keys: 'f', onSelect: noop },
            { id: 'print', label: 'Print', onSelect: noop },
            { id: 'copy', label: 'Copy link', onSelect: noop, groupStart: true },
            { id: 'keys', label: 'Keyboard shortcuts', keys: '?', onSelect: noop },
          ]}
        />
      </Demo>
      <Demo title="Signed out">
        <ToolRow signedIn={false} next="/kit" tools={[{ id: 'listen', label: 'Listen', onSelect: noop }, { id: 'save', label: 'Save', onSelect: noop, needsSignIn: true }]} />
      </Demo>
      <Demo title="Page stepper">
        <PageStepper page={3} pages={Array.from({ length: 24 }, (_, i) => ({ title: `Page ${i + 1}`, to: `/kit?page=${i + 1}#reader-tools` }))} />
      </Demo>
      <Demo title="Time left (tap to change what it shows)">
        <TimeLeft facts={{ minutes: 8, share: 0.52, place: { kind: 'page', n: 3, of: 24 } }} />
      </Demo>
    </KitSection>
  )
}

export function LessonEndSection() {
  const [answer, setAnswer] = useState<string | null>(null)
  const right = answer === 'b'
  return (
    <KitSection title="Checks and the end of a lesson" intro="One check question, then the end block: the reason in words until the lesson is earned, then Finish. The pen writes once, the moment it is earned." source="Our parts (03 §A7, §A8) on the kit's radio group, button and status.">
      <Demo title="Check question">
        <CheckQuestion
          n={3}
          of={5}
          stem="A process is waiting for a disk read. Which state is it in?"
          options={[
            { id: 'a', text: 'Running' },
            { id: 'b', text: 'Blocked (waiting)' },
            { id: 'c', text: 'Ready' },
            { id: 'd', text: 'Terminated' },
          ]}
          onCheck={setAnswer}
          result={answer ? { right, chosen: answer, explanation: 'It cannot run until the disk answers, so the kernel moves it out of the ready queue.' } : undefined}
          hint="Could the scheduler pick it right now?"
        />
      </Demo>
      <Demo title="A number">
        <CheckQuestion stem="How many states does the five-state model have?" onCheck={noop} unit="states" />
      </Demo>
      <Demo title="End block: checks left">
        <EndBlock read answered={2} checks={5} done={false} signedIn next={{ title: 'Kernel modes and system calls', to: '/kit#lesson-end', minutes: 14 }} prev={{ title: 'Process creation', to: '/kit#lesson-end' }} />
      </Demo>
      <Demo title="End block: earned">
        <EndBlock read answered={5} checks={5} done signedIn justEarned finishedOn="17 Dec" onReadAgain={noop} onUnmark={noop} practise={{ to: '/kit#lesson-end', count: 6 }} />
      </Demo>
      <Demo title="End block: signed out">
        <EndBlock read={false} answered={0} checks={5} done={false} signedIn={false} />
      </Demo>
    </KitSection>
  )
}

export function CoachSection() {
  return (
    <KitSection title="Coach and preview" intro="A short guide pinned to parts of the screen, and a lesson preview when the pointer rests on a link (never on touch)." source="Our parts (03 §A14, §A15) on the kit's popover and hover card.">
      <Demo title="Guide">
        <div className="flex flex-wrap items-center gap-3">
          <span data-coach="kit-a" className="t-sm">First target</span>
          <span data-coach="kit-b" className="t-sm">Second target</span>
          <Button variant="secondary" size="sm" onClick={() => restartCoach('kit')}>
            Show the guide
          </Button>
          <CoachPopover id="kit" autoStart={false} steps={[{ target: 'kit-a', text: 'This is where the guide starts.' }, { target: 'kit-b', text: 'Each step points at one part.' }]} />
        </div>
      </Demo>
      <Demo title="Preview">
        <HoverPreview load={() => Promise.resolve({ title: 'Process states', line: 'One process, five states.', facts: '22 min · 5 checks', state: 'part' })}>
          <a href="#coach">Process states</a>
        </HoverPreview>
      </Demo>
    </KitSection>
  )
}
