/*
  Labs, /engineering/labs (phase P30; PRESENTATION.md §5): the course's tools
  on their own. Each runs live: your own connection (the hub's panel), DNS
  looked up step by step from the root servers (P29), and the real shop the
  lessons use, open in your own browser at /lab/checkout/cart. Tools still being
  built are listed as coming, not hidden.
*/
import { Link } from 'react-router-dom'
import { CircleDashed, Network, ShoppingCart } from 'lucide-react'
import { BackButton } from '@/components/ui'
import { useInk } from '@/lib/ink'
import { engineeringHref } from '../href'
import { DnsLookup } from './LivePanel'
import { useCourse } from './useCourse'
import '../ep.css'

export default function LabsPage() {
  // Under Nexora Ink the breadcrumb and the phone top bar go back; no in-page Back.
  const ink = useInk()
  const { t } = useCourse()
  return (
    <div className="ep mx-auto w-full max-w-4xl px-4 pt-6">
      {!ink && (
        <div>
          <BackButton />
        </div>
      )}
      <header className="grid gap-2">
        <p className="ep-kicker">{t('eng.ui.home.title')}</p>
        <h1 className="ep-title">{t('eng.ui.hub.labs')}</h1>
        <p className="ep-lead">{t('eng.ui.labs.lead')}</p>
      </header>

      <section className="ep-box">
        <DnsLookup t={t} defaultName="nexoraguru.in" level={2} />
      </section>

      <section className="ep-box" aria-labelledby="ep-more-labs">
        <h2 id="ep-more-labs" className="ep-h2">
          {t('eng.ui.labs.more')}
        </h2>
        <ul className="ep-rows mt-2">
          <li>
            <Link to={engineeringHref()} className="ep-row ep-row-link">
              <span className="ep-state" aria-hidden="true">
                <Network className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="ep-row-q block">{t('eng.ui.labs.connection')}</span>
                <span className="ep-row-sub block">{t('eng.ui.labs.connection.sub')}</span>
              </span>
              <span className="ep-row-sub">{t('eng.ui.label.live')}</span>
            </Link>
          </li>
          <li>
            <a href="/lab/checkout/cart" className="ep-row ep-row-link">
              <span className="ep-state" aria-hidden="true">
                <ShoppingCart className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="ep-row-q block">{t('eng.ui.labs.shop')}</span>
                <span className="ep-row-sub block">{t('eng.ui.labs.shop.sub')}</span>
              </span>
              <span className="ep-row-sub">{t('eng.ui.label.live')}</span>
            </a>
          </li>
          {(['map', 'studio', 'chaos'] as const).map((k) => (
            <li key={k}>
              <div className="ep-row" data-coming="true">
                <span className="ep-state" data-state="coming" aria-hidden="true">
                  <CircleDashed className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="ep-row-q block">{t(`eng.ui.labs.${k}`)}</span>
                  <span className="ep-row-sub block">{t(`eng.ui.labs.${k}.sub`)}</span>
                </span>
                <span className="ep-row-sub">{t('eng.ui.module.coming')}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
