/*
  The code editor's settings (docs/redesign/06 E9). The same keys the editor
  and the Solve page read today (font_size, tab_size, word_wrap, minimap,
  bracket_color, ai_hints, time_limit, auto_submit, default_lang); each saves
  at once. Shown in Learning for now; 12d-2c gives it its own page.
*/
import { useEffect, useState } from 'react'
import type { LanguageOption } from '@/components/account/types'
import { api } from '@/lib/api'
import { SavedLine, Section, useSaveState } from './kit'
import { SelectRow, SwitchRow } from './prefs'

function useLanguages(): LanguageOption[] {
  const [languages, setLanguages] = useState<LanguageOption[]>([])
  useEffect(() => {
    let live = true
    api
      .get<LanguageOption[]>('/api/languages')
      .then((l) => live && setLanguages(Array.isArray(l) ? l : []))
      .catch(() => live && setLanguages([]))
    return () => {
      live = false
    }
  }, [])
  return languages
}

export function EditorSettings() {
  const state = useSaveState()
  const languages = useLanguages()
  const run = state.run
  return (
    <>
      <Section id="editor" title="Code editor" line="How code looks and behaves when you write it.">
        <SelectRow
          id="default-lang"
          k="default_lang"
          label="Default language"
          description="Chosen first when you open a problem."
          fallback="cpp"
          options={languages.map((l) => ({ value: l.id, label: l.label }))}
          run={run}
        />
        <SelectRow id="font-size" k="font_size" label="Font size" fallback="14" options={['12', '13', '14', '15', '16', '18', '20'].map((v) => ({ value: v, label: `${v} px` }))} run={run} />
        <SelectRow id="tab-size" k="tab_size" label="Tab size" fallback="4" options={['2', '4', '8'].map((v) => ({ value: v, label: `${v} spaces` }))} run={run} />
        <SwitchRow id="word-wrap" k="word_wrap" label="Word wrap" description="Long lines wrap instead of scrolling sideways." run={run} />
        <SwitchRow id="minimap" k="minimap" label="Minimap" description="A small map of the whole file at the side." run={run} />
        <SwitchRow id="brackets" k="bracket_color" label="Bracket colours" description="Each pair of brackets gets its own colour." on run={run} />
        <SwitchRow id="ai-hints" k="ai_hints" label="Inline suggestions" description="The editor suggests the rest of a line as you type." on run={run} />
      </Section>
      <Section id="running" title="Running code" line="What happens when you run and submit.">
        <SelectRow
          id="time-limit"
          k="time_limit"
          label="Time limit when you run"
          fallback="5000"
          options={[
            { value: '2000', label: '2 seconds' },
            { value: '3000', label: '3 seconds' },
            { value: '5000', label: '5 seconds' },
            { value: '10000', label: '10 seconds' },
          ]}
          run={run}
        />
        <SwitchRow id="auto-submit" k="auto_submit" label="Submit when every test passes" description="Skips pressing Submit after a run that passes all the examples." run={run} />
      </Section>
      <SavedLine state={state.state} />
    </>
  )
}
