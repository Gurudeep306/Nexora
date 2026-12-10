/*
  Staff preview of the lesson page (P08): the real player on the fixture
  lesson (tests/fixtures/engineering/content/02-http/01-refresh-warning),
  before any lesson is published. Answers stay in this browser under their
  own key and are never sent. ?lang=pseudo shows the pseudo-language.
*/
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LessonPlayer } from '../player/LessonPlayer'
import { browserStorage, deviceStore } from '../player/store'
import { fixtureCourse } from './fixtureContent'

export default function EngineeringPreviewPage() {
  const [params] = useSearchParams()
  const lang = params.get('lang') === 'pseudo' ? 'pseudo' : 'en'
  const store = useMemo(() => deviceStore(browserStorage(), 'eng.preview'), [])
  const lesson = fixtureCourse.lessons()[0]!
  return <LessonPlayer source={fixtureCourse} lesson={lesson} lang={lang} store={store} hrefOf={() => '/engineering-preview'} canChoose={false} preview />
}
