/*
  The lesson stage by voice (FEATURES.md Part D, P09): every stage control is
  a voice action. These are the phrases, as data; the lesson page attaches
  what each does through the site's useVoiceAction, and the ⌘K palette and the
  shortcut sheet list them too. Checked with the site's matcher by
  tests/engineering-voice.test.js (each phrase reaches its action, and a
  question never fires one).

  The shape is the site's ActionSpec (voice/actions/types.ts), written here
  without importing it so this folder stays self-contained.
*/

export interface StageVoiceSpec {
  id: string
  /** The title's message id (eng.ui.voice.*), shown in the palette. */
  title: string
  risk: 'safe'
  say: { en: string[]; hi?: string[] }
  args?: Record<string, string[]>
}

export type StageVoiceId = 'eng.stage.next' | 'eng.stage.previous' | 'eng.stage.first' | 'eng.stage.last' | 'eng.stage.why' | 'eng.stage.replay' | 'eng.stage.view'

export const STAGE_VOICE: readonly (StageVoiceSpec & { id: StageVoiceId })[] = [
  { id: 'eng.stage.next', title: 'eng.ui.voice.next', risk: 'safe', say: { en: ['next step', 'step forward', 'go to the next step'], hi: ['agla step', 'aage badho', 'अगला स्टेप'] } },
  { id: 'eng.stage.previous', title: 'eng.ui.voice.previous', risk: 'safe', say: { en: ['previous step', 'step back', 'go back a step'], hi: ['pichla step', 'ek step peeche', 'पिछला स्टेप'] } },
  { id: 'eng.stage.first', title: 'eng.ui.voice.first', risk: 'safe', say: { en: ['first step', 'start from the beginning', 'go to the start'], hi: ['pehla step', 'shuru se'] } },
  { id: 'eng.stage.last', title: 'eng.ui.voice.last', risk: 'safe', say: { en: ['last step', 'go to the end', 'final step'], hi: ['aakhri step', 'end pe jao'] } },
  { id: 'eng.stage.why', title: 'eng.ui.voice.why', risk: 'safe', say: { en: ['why', 'show why', 'open why', 'why did this happen'], hi: ['kyun', 'kyun hua', 'क्यों'] } },
  { id: 'eng.stage.replay', title: 'eng.ui.voice.replay', risk: 'safe', say: { en: ['replay the step', 'play the step again', 'replay'], hi: ['step phir se chalao', 'dobara chalao'] } },
  {
    id: 'eng.stage.view',
    title: 'eng.ui.voice.view',
    risk: 'safe',
    args: { view: ['browser|the browser|ब्राउज़र', 'wire|network|the wire', 'server|the server|सर्वर', 'code|the code|कोड', 'machine|the machine|मशीन', 'bytes|the bytes|बाइट्स'] },
    say: { en: ['show the {view}', 'show {view}', 'open the {view}', '{view} view'], hi: ['{view} dikhao', '{view} kholo'] },
  },
]
