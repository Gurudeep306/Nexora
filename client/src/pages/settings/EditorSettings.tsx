/*
  The code editor's settings (docs/redesign/06 E9): the keys the editor reads
  today (components/solve/CodeEditor.tsx: font size, word wrap and minimap
  per device, tab size and bracket colours from the account); each saves at once. The old form's other keys
  (default language, inline suggestions, run time limit, auto-submit) were
  read only by the retired public/js/app.js, so they are not offered: a
  switch must do what it says (LANES §4 asks the Solve page's owner).
  Shown in Learning for now; 12d-2c gives it its own page.
*/
import { useState } from 'react'
import { SwitchField } from '@/components/sc/switch'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Row, SavedLine, Section, useSaveState, useSettings } from './kit'
import { SelectRow, SwitchRow } from './prefs'

/* The editor keeps these three per device (CodeEditor.tsx reads localStorage
   first and copies them to the account). Writing both keeps this page and the
   editor in step on this device, with the editor's own defaults. */
const DEVICE = { font: 'nexora:editor-font', wrap: 'nexora:editor-wrap', minimap: 'nexora:editor-minimap' } as const
function readDevice(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function writeDevice(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage blocked: the account still has it */
  }
}

function DeviceRows({ run }: { run: (fn: () => Promise<boolean>) => Promise<boolean> }) {
  const { settings, save } = useSettings()
  const [font, setFont] = useState(() => readDevice(DEVICE.font) || settings?.font_size || '14')
  const [wrap, setWrap] = useState(() => readDevice(DEVICE.wrap) !== 'off')
  const [minimap, setMinimap] = useState(() => readDevice(DEVICE.minimap) === 'on')
  const fonts = ['12', '13', '14', '15', '16', '18', '20']
  return (
    <>
      <Row id="font-size" label="Font size" htmlFor="st-font-size">
        <NativeSelect
          id="st-font-size"
          value={font}
          onChange={(e) => {
            const v = e.target.value
            setFont(v)
            writeDevice(DEVICE.font, v)
            void run(() => save({ font_size: v }))
          }}
        >
          {(fonts.includes(font) ? fonts : [...fonts, font]).map((v) => (
            <NativeSelectOption key={v} value={v}>
              {v} px
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Row>
      <div id="word-wrap" className="st-row st-row-block">
        <SwitchField
          label="Word wrap"
          description="Long lines wrap instead of scrolling sideways."
          checked={wrap}
          onCheckedChange={(v) => {
            setWrap(v)
            writeDevice(DEVICE.wrap, v ? 'on' : 'off')
            void run(() => save({ word_wrap: String(v) }))
          }}
        />
      </div>
      <div id="minimap" className="st-row st-row-block">
        <SwitchField
          label="Minimap"
          description="A small map of the whole file at the side."
          checked={minimap}
          onCheckedChange={(v) => {
            setMinimap(v)
            writeDevice(DEVICE.minimap, v ? 'on' : 'off')
            void run(() => save({ minimap: String(v) }))
          }}
        />
      </div>
    </>
  )
}

export function EditorSettings() {
  const state = useSaveState()
  const run = state.run
  const { settings } = useSettings()
  if (!settings) return null
  return (
    <>
      <Section id="editor" title="Code editor" line="How code looks and behaves when you write it.">
        <DeviceRows run={run} />
        <SelectRow id="tab-size" k="tab_size" label="Tab size" fallback="4" options={['2', '4', '8'].map((v) => ({ value: v, label: `${v} spaces` }))} run={run} />
        <SwitchRow id="brackets" k="bracket_color" label="Bracket colours" description="Each pair of brackets gets its own colour." on run={run} />
      </Section>
      <SavedLine state={state.state} />
    </>
  )
}
