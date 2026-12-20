/*
  Customize sidebar (Linear's personalised sidebar, 2024-12: hide what you do
  not use, choose a count or a dot for news). Every change applies at once and
  is kept with the account (`ui_shell`, src/ui-shell.js), so a phone and a
  laptop agree. Hidden places wait under "More" at the end of the list, never
  gone. Home always stays.
*/
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { Switch } from '@/components/sc/switch'
import { Segmented } from '@/components/sc/segmented'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { useSite } from '@/context/SiteContext'
import { featureForPath } from '@/lib/site'
import { announce } from '@/lib/announce'
import { areaHue } from '@/components/ink/areas'
import { AREAS, type AreaId } from './nav'
import { DEFAULT_ACCOUNT, setAccount, useShell } from './shellStore'

/** Loaded on first open (CustomizeHost in customize.tsx), so it costs the first paint nothing. */
export default function CustomizeSidebar({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const { account } = useShell()
  const { pathOn, featureOn } = useSite()
  const areas = AREAS.filter((a) => pathOn(a.to) && featureOn(featureForPath(a.to)))
  const hidden = new Set<AreaId>(account.hiddenAreas)
  const toggle = (id: AreaId, show: boolean) => {
    const next = show ? account.hiddenAreas.filter((h) => h !== id) : [...account.hiddenAreas, id]
    setAccount({ hiddenAreas: next })
  }
  const reset = () => {
    setAccount({ hiddenAreas: DEFAULT_ACCOUNT.hiddenAreas, badges: DEFAULT_ACCOUNT.badges, showToday: DEFAULT_ACCOUNT.showToday, showLevel: DEFAULT_ACCOUNT.showLevel })
    announce('Sidebar reset')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen} guard={false}>
      <DialogContent size="sm" className="sb-custom">
        <DialogHeader>
          <DialogTitle>Customize sidebar</DialogTitle>
          <DialogDescription>Keep only what you use. Hidden places stay one click away under More.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <section className="sb-custom-sec" aria-labelledby="sb-custom-places">
            <h3 id="sb-custom-places" className="sb-custom-h">Places</h3>
            <ul className="sb-custom-list">
              {areas.map((a) => {
                const id = `sb-custom-${a.id}`
                const locked = a.id === 'home'
                return (
                  <li key={a.id} className="sb-custom-row" data-area={areaHue(a.to)}>
                    <span className="sb-tile" aria-hidden="true">
                      <Icon line={a.icon} size={16} />
                    </span>
                    <label htmlFor={id} className="sb-custom-label">
                      {a.label}
                      {locked && <span className="sb-custom-note">Always shown</span>}
                    </label>
                    <Switch id={id} checked={locked || !hidden.has(a.id)} disabled={locked} onCheckedChange={(on) => toggle(a.id, !!on)} />
                  </li>
                )
              })}
            </ul>
          </section>
          <section className="sb-custom-sec" aria-labelledby="sb-custom-news">
            <h3 id="sb-custom-news" className="sb-custom-h">New messages, due cards and live rooms</h3>
            <Segmented
              label="Show news as"
              value={account.badges}
              onValueChange={(v) => setAccount({ badges: v })}
              options={[
                { value: 'count', label: 'Number' },
                { value: 'dot', label: 'Dot' },
              ]}
            />
          </section>
          <section className="sb-custom-sec" aria-labelledby="sb-custom-top">
            <h3 id="sb-custom-top" className="sb-custom-h">At the top</h3>
            <ul className="sb-custom-list">
              <li className="sb-custom-row">
                <label htmlFor="sb-custom-today" className="sb-custom-label">
                  Your day
                  <span className="sb-custom-note">Streak and Continue where you left off</span>
                </label>
                <Switch id="sb-custom-today" checked={account.showToday} onCheckedChange={(on) => setAccount({ showToday: !!on })} />
              </li>
              <li className="sb-custom-row">
                <label htmlFor="sb-custom-level" className="sb-custom-label">
                  Level and XP
                  <span className="sb-custom-note">Your level and the points to the next</span>
                </label>
                <Switch id="sb-custom-level" checked={account.showLevel} onCheckedChange={(on) => setAccount({ showLevel: !!on })} />
              </li>
            </ul>
          </section>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={reset}>
            Reset
          </Button>
          <Button onClick={() => setOpen(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
