/*
  Appearance under Nexora Ink (docs/redesign/06 E6, D39): Light or Dark, and
  the four comfort settings people need: text size, reading font, reduce
  motion and underlined links. The whole page fits one screen. Every choice
  applies at once on this device (Look v7, theme/look.ts) and LookSync saves
  it to the account; "Saved" shows only once the account has it.
  Mode cards: Base UI RadioGroup and Radio (MIT, @base-ui/react), so the pair
  is one tab stop and the arrow keys choose; the card is a real miniature of
  Home in that mode (components/look/MiniHome.tsx).
*/
import { useEffect, useState } from 'react'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Segmented } from '@/components/sc/segmented'
import { SwitchField } from '@/components/sc/switch'
import { MiniHome } from '@/components/look/MiniHome'
import { LOOK_SYNCED_EVENT } from '@/components/look/LookSync'
import { useTheme } from '@/context/ThemeContext'
import type { LookV7 } from '@/theme/look'
import { Row, SavedLine, Section } from './kit'

type Mode = 'dark' | 'light'
const MODES: { id: Mode; label: string }[] = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
]

/** "Saving…" from the first change on this page until the account answers. */
function useLookSaved() {
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  useEffect(() => {
    const on = (e: Event) => setState((s) => (s === 'idle' ? s : (e as CustomEvent<{ ok: boolean }>).detail?.ok ? 'saved' : 'error'))
    window.addEventListener(LOOK_SYNCED_EVENT, on)
    return () => window.removeEventListener(LOOK_SYNCED_EVENT, on)
  }, [])
  return { state, changed: () => setState('saving') }
}

export function AppearancePage() {
  const { mode, setAppearance, inkLook, setInkLook } = useTheme()
  const saved = useLookSaved()
  const set = (patch: Partial<Omit<LookV7, 'v'>>) => {
    setInkLook(patch)
    saved.changed()
  }
  return (
    <>
      <Section id="mode" title="Light or dark" line="Saved to your account, on every device.">
        <RadioGroup
          className="st-modes"
          aria-label="Light or dark"
          value={mode}
          onValueChange={(v) => {
            setAppearance(v as Mode)
            saved.changed()
          }}
        >
          {MODES.map((m) => (
            <Radio.Root key={m.id} value={m.id} className="st-mode" data-mode-card={m.id} nativeButton render={<button type="button" />}>
              <MiniHome mode={m.id} />
              <span className="st-mode-label">
                {m.label}
                {mode === m.id && <span className="st-mode-stop" aria-hidden="true" />}
              </span>
            </Radio.Root>
          ))}
        </RadioGroup>
      </Section>
      <Section id="comfort" title="Text and motion" line="Sizes, the reading face, movement and links.">
        <Row id="text-size" label="Text size">
          <Segmented<LookV7['textSize']>
            label="Text size"
            value={inkLook.textSize}
            options={[
              { value: 'sm', label: 'Small' },
              { value: 'md', label: 'Default' },
              { value: 'lg', label: 'Large' },
            ]}
            onValueChange={(v) => set({ textSize: v })}
          />
        </Row>
        <Row id="read-font" label="Reading font" description="Book is Newsreader, Plain is Inter.">
          <Segmented<LookV7['readFont']>
            label="Reading font"
            value={inkLook.readFont}
            options={[
              { value: 'book', label: 'Book' },
              { value: 'plain', label: 'Plain' },
            ]}
            onValueChange={(v) => set({ readFont: v })}
          />
        </Row>
        <Row id="motion" label="Reduce motion" description="System follows your device.">
          <Segmented<LookV7['reduceMotion']>
            label="Reduce motion"
            value={inkLook.reduceMotion}
            options={[
              { value: 'system', label: 'System' },
              { value: 'on', label: 'On' },
            ]}
            onValueChange={(v) => set({ reduceMotion: v })}
          />
        </Row>
        <div id="underline" className="st-row st-row-block">
          <SwitchField label="Underline links" checked={inkLook.underlineLinks} onCheckedChange={(v) => set({ underlineLinks: v })} />
        </div>
      </Section>
      <SavedLine state={saved.state} />
    </>
  )
}
