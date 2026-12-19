/*
  Settings → Editor (docs/redesign/06 E9): the keys the editor reads today
  (components/solve/CodeEditor.tsx): font size, word wrap and minimap per
  device (it reads localStorage and copies them to the account), tab size and
  bracket colours from the account. Each saves at once; a live preview in the
  Nexora Ink code theme follows them (EditorPreview, loaded on this page only).
  The old form's other keys (default language, inline suggestions, run time
  limit, auto-submit) were read only by the retired public/js/app.js, so they
  are not offered: a switch must do what it says (LANES §4).
*/
import { lazy, Suspense, useState } from 'react'
import { SwitchField } from '@/components/sc/switch'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { useTheme } from '@/context/ThemeContext'
import { Row, SavedLine, Section, useSaveState, useSettings } from './kit'
import { flag } from './prefs'

const EditorPreview = lazy(() => import('./EditorPreview'))

const DEVICE = { font: 'nexora:editor-font', wrap: 'nexora:editor-wrap', minimap: 'nexora:editor-minimap' } as const
const FONTS = ['12', '13', '14', '15', '16', '18', '20']
const TABS = ['2', '4', '8']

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

function Select({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  const sid = `st-${id}`
  return (
    <Row id={id} label={label} htmlFor={sid}>
      <NativeSelect id={sid} value={value} onChange={(e) => onChange(e.target.value)}>
        {(options.some((o) => o.value === value) ? options : [...options, { value, label: value }]).map((o) => (
          <NativeSelectOption key={o.value} value={o.value}>
            {o.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Row>
  )
}

function Switch({ id, label, description, checked, onChange }: { id: string; label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div id={id} className="st-row st-row-block">
      <SwitchField label={label} description={description} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

export function EditorSettings() {
  const { settings, save } = useSettings()
  const { mode } = useTheme()
  const state = useSaveState()
  const [font, setFont] = useState(() => readDevice(DEVICE.font) || settings?.font_size || '14')
  const [wrap, setWrap] = useState(() => readDevice(DEVICE.wrap) !== 'off')
  const [minimap, setMinimap] = useState(() => readDevice(DEVICE.minimap) === 'on')
  if (!settings) return null
  const tab = TABS.includes(settings.tab_size) ? settings.tab_size : '4'
  const put = (patch: Record<string, string>) => void state.run(() => save(patch))
  return (
    <>
      <Section id="editor" title="Code editor" line="How code looks and behaves when you write it.">
        <Select
          id="font-size"
          label="Font size"
          value={font}
          options={FONTS.map((v) => ({ value: v, label: `${v} px` }))}
          onChange={(v) => {
            setFont(v)
            writeDevice(DEVICE.font, v)
            put({ font_size: v })
          }}
        />
        <Select id="tab-size" label="Tab size" value={tab} options={TABS.map((v) => ({ value: v, label: `${v} spaces` }))} onChange={(v) => put({ tab_size: v })} />
        <Switch
          id="word-wrap"
          label="Word wrap"
          description="Long lines wrap instead of scrolling sideways."
          checked={wrap}
          onChange={(v) => {
            setWrap(v)
            writeDevice(DEVICE.wrap, v ? 'on' : 'off')
            put({ word_wrap: String(v) })
          }}
        />
        <Switch
          id="minimap"
          label="Minimap"
          description="A small map of the whole file at the side."
          checked={minimap}
          onChange={(v) => {
            setMinimap(v)
            writeDevice(DEVICE.minimap, v ? 'on' : 'off')
            put({ minimap: String(v) })
          }}
        />
        <Switch id="brackets" label="Bracket colours" description="Each pair of brackets gets its own colour." checked={flag(settings, 'bracket_color', true)} onChange={(v) => put({ bracket_color: String(v) })} />
      </Section>
      <section className="st-preview" aria-labelledby="st-preview-h">
        <h2 id="st-preview-h" className="st-h">
          Preview
        </h2>
        <Suspense fallback={<div className="st-code-preview" aria-busy="true" />}>
          <EditorPreview mode={mode} fontSize={Number(font)} tabSize={Number(tab)} wrap={wrap} />
        </Suspense>
      </section>
      <SavedLine state={state.state} />
    </>
  )
}
