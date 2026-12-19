/*
  Settings → Voice and Guru under Ink (docs/redesign/06 E7): voice commands,
  how answers are read aloud, Guru on this device and the optional Bharat Code
  Speech opt-in, built from the kit. The state and the downloads are the same
  hooks the old card uses (voice/VoiceSettings.tsx), so the two never differ.
*/
import { Volume2 } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { RadioChoice, RadioGroup } from '@/components/sc/radio-group'
import { Segmented } from '@/components/sc/segmented'
import { SwitchField } from '@/components/sc/switch'
import { useAuth } from '@/context/AuthContext'
import { useVoiceSupport } from '@/voice/speech'
import { useVoicePrefs, type VoiceEngine } from '@/voice/prefs'
import { KOKORO_MB, speak } from '@/voice/speak'
import { useOnDevice, useVoiceEngines } from '@/voice/VoiceSettings'
import { Note, Row, Section } from './kit'

const LANGS = [
  { value: 'en-IN' as const, label: 'English or Hinglish' },
  { value: 'hi-IN' as const, label: 'हिन्दी (Hindi)' },
]

export default function VoicePage() {
  const { user } = useAuth()
  const [prefs, setPrefs] = useVoicePrefs(user?.username)
  const supported = useVoiceSupport()

  return (
    <>
      <Section id="voice" title="Voice commands" line="Press the mic in the top bar and say what you want: “notes kholo”, “dark mode”, “wapas jao”.">
        {supported ? (
          <>
            <div className="st-row st-row-block">
              <SwitchField
                label="Voice on"
                description="It only listens while you press the mic. NexoraGuru keeps no recordings."
                checked={prefs.consent}
                onCheckedChange={(on) => setPrefs({ consent: on, consentAt: on ? new Date().toISOString() : undefined })}
              />
            </div>
            <Row id="voice-lang" label="I speak in">
              <Segmented label="I speak in" size="sm" value={prefs.lang} options={LANGS} onValueChange={(lang) => setPrefs({ lang })} />
            </Row>
          </>
        ) : (
          <Note>This browser can’t listen yet. Voice works in Chrome, Edge and Safari, and in other browsers once your school turns on voice recognition.</Note>
        )}
      </Section>

      {supported && (
        <>
          <Section id="read-aloud" title="Reading answers aloud" line="The words are always shown too.">
            <div className="st-row st-row-block">
              <SwitchField label="Read answers aloud" description="For example “i changed from 3 to 4…”." checked={prefs.speak} onCheckedChange={(on) => setPrefs({ speak: on })} />
            </div>
            {prefs.speak && <Engines />}
          </Section>
          <GuruHere />
          <Section id="speech-set" title="Bharat Code Speech" line="Optional. A public set of recordings of how Indian students say code. Nothing is recorded now.">
            <div className="st-row st-row-block">
              <SwitchField
                label="I’m 18 or older, or my parent or guardian agrees"
                checked={prefs.adultOrGuardian}
                onCheckedChange={(on) => setPrefs({ adultOrGuardian: on, corpus: on && prefs.corpus })}
              />
            </div>
            <div className="st-row st-row-block">
              <SwitchField
                label="Ask me later to help"
                description="You’ll be asked again before anything is recorded."
                disabled={!prefs.adultOrGuardian}
                checked={prefs.corpus}
                onCheckedChange={(on) => setPrefs({ corpus: on })}
              />
            </div>
          </Section>
        </>
      )}
    </>
  )
}

/** Which voice reads answers (docs/voice/STEP1_EARS_DESIGN.md §S8). */
function Engines() {
  const { prefs, setPrefs, natural, voices, kokoro, download, sample } = useVoiceEngines()
  const kokoroReady = prefs.kokoro || kokoro.state === 'ready'
  return (
    <>
      <div className="st-row st-row-block">
        <RadioGroup aria-label="Voice" value={prefs.engine} onValueChange={(v) => setPrefs({ engine: v as VoiceEngine })}>
          <RadioChoice value="auto" label="The best available" description="The natural voice when it’s set up, otherwise this device’s." />
          <RadioChoice
            value="natural"
            disabled={!natural?.available}
            label="Natural Indian voice"
            description={natural?.available ? 'An AI voice made on our server from the answer text only; nothing you say goes there.' : 'Not set up on this site yet.'}
          />
          <RadioChoice
            value="kokoro"
            disabled={!kokoroReady}
            label="Kokoro on this device"
            description={`An AI voice with Indian voices in English and Hindi. Free and private: it runs in your browser after a one-time download of about ${KOKORO_MB} MB (Wi-Fi recommended). Best on a laptop; it can be slow on phones.`}
          />
          <RadioChoice value="device" label="This device’s own voice" />
        </RadioGroup>
      </div>
      {natural?.available && (prefs.engine === 'natural' || prefs.engine === 'auto') && voices.length > 0 && (
        <Row id="voice-name" label="Natural voice" htmlFor="st-voice-name">
          <NativeSelect id="st-voice-name" value={prefs.voice && voices.some((v) => v.id === prefs.voice) ? prefs.voice : ''} onChange={(e) => setPrefs({ voice: e.target.value })}>
            <NativeSelectOption value="">{voices[0].label} (default)</NativeSelectOption>
            {voices.slice(1).map((v) => (
              <NativeSelectOption key={v.id} value={v.id}>
                {v.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Row>
      )}
      {!kokoroReady && (
        <Row
          id="kokoro"
          label="Kokoro"
          description={
            <span aria-live="polite">
              {kokoro.state === 'loading' ? `Downloading… ${Math.round(kokoro.p * 100)}%` : kokoro.state === 'failed' ? 'The download didn’t finish. Try again on Wi-Fi.' : 'Downloads only when you press the button.'}
            </span>
          }
        >
          <Button size="sm" variant="secondary" onClick={() => void download()} loading={kokoro.state === 'loading'}>
            Download Kokoro
          </Button>
        </Row>
      )}
      <Row id="try-voice" label="Hear it">
        <Button size="sm" variant="ghost" onClick={() => speak(sample, prefs.lang)}>
          <Icon icon={Volume2} size={16} /> Try the voice
        </Button>
      </Row>
    </>
  )
}

/** Guru on this device (docs/voice/BLUEPRINT.md §4.6): download once, answer here, private. */
function GuruHere() {
  const { prefs, brain, tier, busy, start, remove, line, size } = useOnDevice()
  return (
    <Section
      id="guru-here"
      title="Guru on this device"
      line="Answers your questions here: private, free, and it keeps working on a weak connection. Questions you haven’t solved yet still go to the server, so hints stay fair."
    >
      <Row
        id="guru-download"
        label={tier ? `${tier.name}, built on Qwen3.5 (Apache licence)` : 'Guru on this device'}
        description={
          <span aria-live="polite">{line || (tier && size ? `A one-time download of about ${size} (Wi-Fi recommended).` : 'Checking what this device can run…')}</span>
        }
      >
        {!prefs.brain && tier && (
          <Button size="sm" variant="secondary" onClick={() => void start()} loading={busy}>
            Download
          </Button>
        )}
        {prefs.brain && brain.status !== 'ready' && !busy && brain.status !== 'failed' && brain.status !== 'unsupported' && (
          <Button size="sm" variant="secondary" onClick={() => void start()}>
            Start now
          </Button>
        )}
        {prefs.brain && (
          <Button size="sm" variant="ghost" onClick={() => void remove()} disabled={busy}>
            Remove
          </Button>
        )}
      </Row>
    </Section>
  )
}
