/*
  Shared by the hub and the module pages (phase P30): a station's one-line
  state.
*/
import type { Translator } from '@/engineering/i18n/t'
import type { Station } from './curriculum'

export function StationMeta({ t, s }: { t: Translator; s: Station }) {
  switch (s.state) {
    case 'done':
      return <>{t('eng.ui.hub.station.done')}</>
    case 'caught-up':
      return <>{t('eng.ui.hub.station.caught-up')}</>
    case 'going':
      return <>{t('eng.ui.hub.station.going', { done: s.done, planned: s.planned })}</>
    case 'skipped':
      return <>{t('eng.ui.hub.station.skipped')}</>
    case 'coming':
      return <>{s.module.skippable ? t('eng.ui.hub.station.first') : t('eng.ui.hub.station.coming')}</>
    default:
      return <>{s.module.skippable ? t('eng.ui.hub.station.first') : t('eng.ui.hub.station.new', { published: s.published })}</>
  }
}

