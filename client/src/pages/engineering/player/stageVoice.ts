/*
  The lesson stage by voice (P09; FEATURES.md Part D): every stage control is
  a voice action, offered while the stage is on the page. The phrases are
  data in engineering/lesson/voice.ts (tests/engineering-voice.test.js).
*/
import { useMemo } from 'react'
import { useVoiceActions } from '@/voice/actions/useVoiceAction'
import type { VoiceAction } from '@/voice/actions/types'
import type { Translator } from '@/engineering/i18n/t'
import type { StageApi, ViewId } from '@/engineering/views/Stage'
import { STAGE_VOICE, type StageVoiceId } from '@/engineering/lesson/voice'

/** Every stage control as a voice action (and in the ⌘K palette while the stage is on the page). */
export function useStageVoice(t: Translator, stage: StageApi | null) {
  const actions = useMemo<VoiceAction[]>(() => {
    if (!stage) return []
    const run: Record<StageVoiceId, (args: Record<string, string>) => void> = {
      'eng.stage.next': () => stage.go(stage.step() + 1),
      'eng.stage.previous': () => stage.go(stage.step() - 1),
      'eng.stage.first': () => stage.go(0),
      'eng.stage.last': () => stage.go(stage.total() - 1),
      'eng.stage.why': () => stage.why(true),
      'eng.stage.replay': () => stage.replay(),
      'eng.stage.view': (args) => void stage.view(args.view as ViewId),
    }
    return STAGE_VOICE.map((s) => ({
      id: s.id,
      title: t(s.title),
      group: t('eng.ui.stage.title'),
      say: s.say,
      args: s.args,
      risk: s.risk,
      // Only while the stage is on screen.
      when: () => !!stage.el()?.isConnected,
      run: (args) => run[s.id](args),
    }))
  }, [stage, t])
  useVoiceActions(actions)
}

