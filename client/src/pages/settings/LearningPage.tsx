/*
  Settings → Learning under Nexora Ink (docs/redesign/06 E8): goals, the
  keyboard, and the code editor (E9; its own page in 12d-2c). Everything saves
  at once and says "Saved".
    Daily goal   the problems a day Home counts (key daily_goal).
    GATE paper   the same choice as GATE's paper menu (gate/ink/PaperMenu.tsx):
                 kept in this browser (examStore) and in the GATE plan.
    Single keys  the shell's account setting ui_shell.singleKeys; "See all
                 shortcuts" opens the ? sheet.
  Not offered (06 E8 listed them, nothing reads them yet): first day of the
  week, interface sounds and vibration. Each needs its feature first.
*/
import { useState } from 'react'
import { Button } from '@/components/sc/button'
import { Segmented } from '@/components/sc/segmented'
import { SwitchField } from '@/components/sc/switch'
import { setAccount, useShell } from '@/components/shell/shellStore'
import { SHORTCUTS_EVENT } from '@/components/shell/keys/ShortcutSheet'
import { useAuth } from '@/context/AuthContext'
import { gateApi } from '@/gate/api'
import { useGateExam } from '@/gate/shell/examStore'
import { useGatePlan } from '@/gate/shell/useGateData'
import { DEFAULT_PLAN, readLocalPlan } from '@/gate/insights/planInputs'
import { Row, SavedLine, Section, useSaveState } from './kit'
import { ChoiceRow } from './prefs'
import { EditorSettings } from './EditorSettings'

type Paper = 'CSE' | 'DA' | 'BOTH'

function GatePaperRow({ run }: { run: (fn: () => Promise<boolean>) => Promise<boolean> }) {
  const { user } = useAuth()
  const [exam, setExam] = useGateExam()
  const q = useGatePlan()
  const plan = q.data ?? readLocalPlan()
  const [choice, setChoice] = useState<Paper>(plan?.exam === 'BOTH' ? 'BOTH' : exam)
  const current: Paper = plan?.exam === 'BOTH' ? 'BOTH' : choice
  return (
    <Row id="gate-paper" label="GATE paper" description="The paper GATE pages, tests and your plan follow.">
      <Segmented<Paper>
        label="GATE paper"
        value={current}
        options={[
          { value: 'CSE', label: 'CSE' },
          { value: 'DA', label: 'DA' },
          { value: 'BOTH', label: 'Both' },
        ]}
        onValueChange={(v) => {
          setChoice(v)
          if (v !== 'BOTH') setExam(v)
          if (!user) return
          void run(async () => {
            try {
              const base = plan ?? DEFAULT_PLAN
              // A sitting of the other paper can't stay (the server refuses a CS sitting on a DA plan).
              const keepSitting = v === 'BOTH' || !base.examSession || base.examSession === 'other' || base.examSession.startsWith(v === 'DA' ? 'DA' : 'CS')
              const r = await gateApi.savePlan({ ...base, exam: v, ...(keepSitting ? {} : { examSession: null }) })
              q.setData(r.plan)
              return true
            } catch {
              return false
            }
          })
        }}
      />
    </Row>
  )
}

export function LearningPage() {
  const state = useSaveState()
  const { account } = useShell()
  return (
    <>
      <Section id="goals" title="Goals" line="What Home and GATE plan around.">
        <ChoiceRow
          id="goal"
          k="daily_goal"
          label="Daily goal"
          description="Problems a day. Home counts them."
          fallback="3"
          options={['1', '2', '3', '5', '8', '10'].map((v) => ({ value: v, label: v }))}
          run={state.run}
        />
        <GatePaperRow run={state.run} />
      </Section>
      <Section id="keyboard" title="Keyboard" line="Shortcuts work on every page.">
        <div id="single-keys" className="st-row st-row-block">
          <SwitchField
            label="Single-key shortcuts"
            description="Keys like g then h, or j and k in lists. Off: only shortcuts with Ctrl or ⌘ work."
            checked={account.singleKeys}
            onCheckedChange={(v) => setAccount({ singleKeys: v })}
          />
        </div>
        <Row label="All shortcuts">
          <Button variant="secondary" size="sm" onClick={() => window.dispatchEvent(new Event(SHORTCUTS_EVENT))}>
            See all shortcuts
          </Button>
        </Row>
      </Section>
      <SavedLine state={state.state} />
      <EditorSettings />
    </>
  )
}
