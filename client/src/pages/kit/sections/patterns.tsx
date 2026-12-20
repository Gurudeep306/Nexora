/* /kit: the page header and the seven page templates (docs/redesign/02-shell.md §19, §20). */
import { useState } from 'react'
import { Button } from '@/components/sc/button'
import { DropdownMenuItem } from '@/components/sc/dropdown-menu'
import { RowItem, RowList, Surface } from '@/components/sc/surface'
import { Segmented } from '@/components/sc/segmented'
import { PageHeader } from '@/components/page/PageHeader'
import {
  BookTemplate,
  DashboardSection,
  DashboardTemplate,
  IndexTemplate,
  LedgerTemplate,
  ReaderTemplate,
  StageTemplate,
  WorkbenchTemplate,
} from '@/components/page/templates'
import { Demo, KitSection, Note } from '../kit'
import { AreaTile, Section, StatCard } from '@/components/ink/premium'
import { AREA_SCALE, type AreaHue } from '@/components/ink/areas'
import { BookOpen, Briefcase, CalendarCheck, Code, Flame, GraduationCap, Radio, Server, Star, Trophy, Users } from '@/components/icon/lucide'
import { Empty } from '@/components/page/Empty'

const LESSONS = ['Why binary search halves the range', 'Lower and upper bound', 'Search on the answer', 'Rotated arrays', 'Peak finding', 'Binary search on reals']

function SampleRows({ n = 4 }: { n?: number }) {
  return (
    <RowList>
      {LESSONS.slice(0, n).map((t, i) => (
        <RowItem key={t} meta={`${6 + i} min`}>
          {t}
        </RowItem>
      ))}
    </RowList>
  )
}

export function PageHeaderSection() {
  return (
    <KitSection title="Page header" intro="The same top on every page: the title, one fact, one main action, the ⋯ menu and the page's views as tabs." source="Our part on the kit's Button, Menu and Dialog (Base UI, MIT); layout after Linear's page headers.">
      <Demo title="With a fact, a primary action and tabs">
        <PageHeader
          title="Binary search"
          fact="9 lessons · 4 done"
          primary={<Button>Continue lesson</Button>}
          menu={<DropdownMenuItem>Reset progress</DropdownMenuItem>}
          tabs={[
            { label: 'Lessons', to: '/kit?section=page-header', current: true },
            { label: 'Questions', to: '/kit?section=page-header&view=questions' },
            { label: 'Skills', to: '/kit?section=page-header&view=skills' },
            { label: 'Plan', to: '/kit?section=page-header&view=plan' },
          ]}
        />
      </Demo>
      <Demo title="Title only">
        <PageHeader title="Saved" />
      </Demo>
      <Note>After the header scrolls under the top bar, a 44px bar keeps the title, the tabs and the main action in the same place.</Note>
    </KitSection>
  )
}

export function TemplatesSection() {
  const [shown, setShown] = useState<'index' | 'book' | 'reader' | 'stage' | 'workbench' | 'ledger' | 'dashboard'>('index')
  const [loading, setLoading] = useState<'loaded' | 'loading'>('loaded')
  const sk = loading === 'loading'
  return (
    <KitSection title="Page templates" intro="Every page picks one of seven layouts; each has a loading shape that matches it exactly." source="Our layouts on the grid in research/08 §2.1; panes from react-resizable-panels 4 (MIT).">
      <div className="kit-row">
        <Segmented
          label="Template"
          value={shown}
          onValueChange={setShown}
          options={[
            { value: 'index', label: 'Index' },
            { value: 'book', label: 'Book' },
            { value: 'reader', label: 'Reader' },
            { value: 'stage', label: 'Stage' },
            { value: 'workbench', label: 'Workbench' },
            { value: 'ledger', label: 'Ledger' },
            { value: 'dashboard', label: 'Dashboard' },
          ]}
        />
        <Segmented label="State" size="sm" value={loading} onValueChange={setLoading} options={[{ value: 'loaded', label: 'Loaded' }, { value: 'loading', label: 'Loading' }]} />
      </div>
      <div className="kit-template-frame" data-template={shown}>
        {shown === 'index' &&
          (sk ? <IndexTemplate.Skeleton /> : (
            <IndexTemplate header={<PageHeader title="Problems" fact="1,240 problems" />} toolbar={<Button variant="outline" size="sm">Filters</Button>}>
              <SampleRows n={6} />
            </IndexTemplate>
          ))}
        {shown === 'book' &&
          (sk ? <BookTemplate.Skeleton /> : (
            <BookTemplate header={<PageHeader title="Operating systems" fact="32 lessons · 6 done" primary={<Button>Continue</Button>} />} rail={<Surface><p className="kit-p">Next: Process states</p></Surface>}>
              <SampleRows n={6} />
            </BookTemplate>
          ))}
        {shown === 'reader' &&
          (sk ? <ReaderTemplate.Skeleton /> : (
            <ReaderTemplate left={<SampleRows n={5} />} right={<p className="kit-p">On this page</p>}>
              <PageHeader title="Lower and upper bound" />
              <p className="kit-p">The column is 680px; the lesson list and "On this page" sit either side on wide screens.</p>
            </ReaderTemplate>
          ))}
        {shown === 'stage' &&
          (sk ? <StageTemplate.Skeleton /> : (
            <StageTemplate header={<strong>Courses map</strong>} stage={<div className="kit-stage-sample">Stage</div>} controls={<Button variant="outline" size="sm">Reset view</Button>} />
          ))}
        {shown === 'workbench' &&
          (sk ? <WorkbenchTemplate.Skeleton /> : (
            <WorkbenchTemplate
              id="kit"
              toolbar={<Button size="sm">Run</Button>}
              panes={[
                { id: 'statement', label: 'Statement', content: <p className="kit-p">Statement</p>, size: 40 },
                { id: 'code', label: 'Code', content: <p className="kit-p">Code</p>, size: 60 },
              ]}
            />
          ))}
        {shown === 'ledger' &&
          (sk ? <LedgerTemplate.Skeleton /> : (
            <LedgerTemplate header={<PageHeader title="Submissions" fact="312 in all" />} toolbar={<Button variant="outline" size="sm">Status</Button>} pager={<span className="kit-p">1–50 of 312</span>}>
              <SampleRows n={6} />
            </LedgerTemplate>
          ))}
        {shown === 'dashboard' &&
          (sk ? <DashboardTemplate.Skeleton /> : (
            <DashboardTemplate header={<PageHeader title="Home" />}>
              <DashboardSection title="Continue" span={8}><SampleRows n={3} /></DashboardSection>
              <DashboardSection title="Today" span={4}><SampleRows n={2} /></DashboardSection>
              <DashboardSection title="This week"><SampleRows n={2} /></DashboardSection>
            </DashboardTemplate>
          ))}
      </div>
    </KitSection>
  )
}

const AREA_ICON: Record<AreaHue, typeof BookOpen> = {
  home: Star,
  learn: BookOpen,
  gate: GraduationCap,
  practice: Code,
  community: Users,
  live: Radio,
  career: Briefcase,
  progress: Trophy,
  saved: Star,
  engineering: Server,
  staff: Star,
}

/** The premium layer's parts (styles/ink-premium.css, components/ink/premium.tsx). */
export function PremiumSection() {
  return (
    <KitSection
      title="Premium parts"
      intro="Colour per area, the stat card, the section head and the empty state on its panel. Every page uses its area's colour for tiles, tabs and empty states; the chrome stays neutral."
      source="Radix Colors scales (MIT) steps 3, 9 and 11; stat cards after shadcn/ui stats blocks and Tremor KPI cards (Apache-2.0); depth after Linear and Material tonal elevation. Research: docs/redesign/polish/research/design-system.md."
    >
      <Demo title="Area colours">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {(Object.keys(AREA_SCALE) as AreaHue[]).map((a) => (
            <span key={a} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <AreaTile icon={AREA_ICON[a]} area={a} />
              <span>{a}</span>
            </span>
          ))}
        </div>
      </Demo>
      <Demo title="Stat cards">
        <div className="pm-grid" data-cols="4">
          <StatCard label="Day streak" value={12} note="best 21" icon={Flame} area="progress" />
          <StatCard label="Problems solved" value={148} note="last 8 weeks" trend={[4, 6, 5, 9, 8, 12, 11, 15]} trendLabel="Solved per week, last 8 weeks" icon={Code} area="practice" />
          <StatCard label="GATE accuracy" value="68%" note="last 30 days" trend={[61, 63, 60, 66, 68]} trendLabel="Accuracy per week" icon={GraduationCap} area="gate" />
          <StatCard label="Lessons this week" value={5} note="goal 7" icon={CalendarCheck} area="learn" />
        </div>
      </Demo>
      <Demo title="Section head">
        <Section title="Continue" line="Pick up where you left off." action={<Button variant="ghost" size="sm">See all</Button>}>
          <div className="pm-grid" data-cols="3">
            <div className="pm-card" data-area="learn"><AreaTile icon={BookOpen} />Process states</div>
            <div className="pm-card" data-area="gate"><AreaTile icon={GraduationCap} />GATE 2024 Set 1</div>
            <div className="pm-card" data-area="practice"><AreaTile icon={Code} />Two pointers</div>
          </div>
        </Section>
      </Demo>
      <Demo title="Empty state on its panel">
        <Empty kind="first-use" icon={Trophy} title="No milestones earned yet" description="Solve your first problem or finish a lesson, and your first milestone appears here." action={<Button>Open a problem</Button>} />
      </Demo>
      <Note>Wrap a part in data-area="gate" (or any area) to give it that area's colours; inside a page it takes the page's area.</Note>
    </KitSection>
  )
}
