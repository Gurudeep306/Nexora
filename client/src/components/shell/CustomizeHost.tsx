/*
  Customize sidebar's door: openCustomize() works from anywhere (the sidebar
  header, "More", the header's right-click menu); CustomizeHost, mounted once
  by InkShell, loads the dialog on first open.
*/
import { lazy, Suspense, useEffect, useState } from 'react'
import { CUSTOMIZE_EVENT } from './customize'


const CustomizeSidebar = lazy(() => import('./CustomizeSidebar'))

export function CustomizeHost() {
  const [open, setOpen] = useState(false)
  const [wanted, setWanted] = useState(false)
  useEffect(() => {
    const onOpen = () => {
      setWanted(true)
      setOpen(true)
    }
    window.addEventListener(CUSTOMIZE_EVENT, onOpen)
    return () => window.removeEventListener(CUSTOMIZE_EVENT, onOpen)
  }, [])
  if (!wanted) return null
  return (
    <Suspense fallback={null}>
      <CustomizeSidebar open={open} setOpen={setOpen} />
    </Suspense>
  )
}
