/*
  Nexora Engineering on the site (BLUEPRINT.md §5): /engineering and
  /engineering/<id>-<slug>. A published lesson opens in the reader
  (LessonPlayer); the hub and module pages say "coming soon" until
  Release 1 (RELEASES.md) is published. A lesson marked `draft` opens for staff only,
  so the owner can try it on the site before approving it. Signed-in members keep their learning on their
  account unless they choose this device (RISKS.md R15); a visitor who is not
  signed in keeps it on this device.
*/
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/ui'
import { Button } from '@/components/sc/button'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { translator } from '@/engineering/i18n'
import { LessonPlayer } from './player/LessonPlayer'
import { course } from './player/courseContent'
import { browserStorage, deviceStore, keepsOnDevice, serverStore, setKeepOnDevice } from './player/store'
import { engineeringHref } from './href'

const LANG = 'en'

function ComingSoon({ missing }: { missing: boolean }) {
  const t = translator(LANG)
  return (
    <div className="mx-auto grid max-w-3xl gap-6 px-4 py-10">
      <PageHeader title={t('eng.ui.home.title')} subtitle={missing ? t('eng.ui.home.missing') : t('eng.ui.home.soon')} />
      {missing && <p className="text-[15px] leading-relaxed text-text-secondary">{t('eng.ui.home.soon')}</p>}
      <div>
        <Button render={<Link to="/courses" />} variant="outline" className="min-h-11">
          {t('eng.ui.home.courses')}
        </Button>
      </div>
    </div>
  )
}

export default function EngineeringPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { isStaff } = useSite()
  const [onDevice, setOnDevice] = useState(keepsOnDevice)
  const signedIn = !!user
  const store = useMemo(() => (signedIn && !onDevice ? serverStore() : deviceStore(browserStorage())), [signedIn, onDevice])
  const found = slug ? course.find(slug) : null
  // A draft waits for the owner's approval (LESSON-SPEC.md §7): staff open it, everyone else sees "coming soon".
  const lesson = found && (!found.draft || isStaff) ? found : null
  // A module address (02-http) is "coming soon" until it is published; anything else unknown is missing.
  if (!lesson) return <ComingSoon missing={!!slug && !/^[0-9]{2}-[a-z][a-z0-9-]*$/.test(slug)} />
  return (
    <LessonPlayer
      source={course}
      lesson={lesson}
      lang={LANG}
      store={store}
      hrefOf={(l) => engineeringHref({ lesson: l })}
      canChoose={signedIn}
      onChooseDevice={(on) => {
        setKeepOnDevice(on)
        setOnDevice(on)
      }}
    />
  )
}
