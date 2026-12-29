/* From the power button to the desktop, and what happens when one link is missing (docs/gate/coa/BEYOND.md, 18-03). The rule is `boot` in ../rules/today.ts. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip } from '../kit/OnChip.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { boot, FAULTS, type Fault, type Shows, type Stage } from '../rules/today.ts'
import { paintBoot } from '../../live/pages.ts'
import { LiveWorks } from '../../live/works/LiveWorks.tsx'
import { Notebook, POWER } from '../../live/works/Notebook.ts'
import { Laptop } from './Laptop.tsx'

const PAGES: Record<Shows, ReactNode> = {
  dark: <div className="td-screen" />,
  logo: <div className="td-screen" data-center=""><b>NEXORA</b><span className="td-bar" /></div>,
  disk: <div className="td-screen"><span>No bootable device found.</span><em>Insert a disk with a system and press any key.</em><span>_</span></div>,
  text: <div className="td-screen">{['memory: 16 GB', 'cores: 8 awake', 'virtual memory: on', 'disk: found, 512 GB', 'keyboard, touchpad: ready', 'network: ready', 'starting the first process ...'].map((t, i) => <span key={t}><em>[ {(0.02 + i * 0.147).toFixed(3)} ]</em> {t}</span>)}</div>,
  panic: <div className="td-screen"><span><em>[ 0.020 ]</em> memory: 16 GB</span><span><em>[ 0.167 ]</em> cores: 8 awake</span><span><em>[ 0.931 ]</em> no driver for the disk</span><span><em>[ 0.932 ]</em> cannot find the first process</span><span>&nbsp;</span><span>The kernel stops here.</span></div>,
  desktop: null,
}
const NAMES: Record<Stage['scene'], { names: Record<string, string>; pins?: Record<string, [number, number]> }> = {
  board: { names: { power: 'Voltages', firmware: 'Firmware', package: 'Processor', ssd: 'Flash storage' }, pins: { power: [-0.7, -1.8], firmware: [0, 1.6], package: [0, 0.75], ssd: [0.3, -0.9] } },
  package: { names: { chip: 'Processor', ram1: 'Main memory' }, pins: { chip: [0, 1.25], ram1: [0, -0.7] } },
  whole: { names: { core: 'Core 1', l2: 'Cache', gpu: 'GPU', small: 'Small cores' }, pins: { core: [0, -0.6], l2: [0, 0], gpu: [1, 0], small: [1.6, 0.85] } },
}

export default function PowerLab() {
  const root = useRef<HTMLElement>(null)
  const [fault, setFault] = useState<Fault>('none')
  const run = boot(fault)
  const steps = useSteps(root, run.length, 3000)
  const now = steps.at ? run[steps.at - 1] : null
  const scene = now?.stage.scene ?? 'board'
  const shows: Shows = !now ? 'dark' : now.broken ? now.stage.breaks!.shows : now.stage.shows
  const [works, setWorks] = useState<Notebook | null>(null)
  useEffect(() => { works?.show(shows === 'desktop' || shows === 'dark' ? shows : (g) => paintBoot(g, shows)) }, [works, shows])
  const reduced = usePrefersReduced()
  // Where nothing plays by itself, the first stage is shown at once.
  const start = () => { if (reduced) steps.go(1); else steps.restart() }
  const off = !steps.at && !steps.playing
  useEffect(() => { works?.press(steps.at === 1 ? POWER : null) }, [works, steps.at])
  return (
    <section className="lx" ref={root} aria-label="What happens after the power button">
      <div className="lx-asks"><Pick label="Missing" value={fault} onPick={(v) => { setFault(v); steps.restart() }} options={(Object.keys(FAULTS) as Fault[]).map((k) => [k, FAULTS[k]] as const)} /></div>
      <div className="td-two">
        <OnChip scene={scene} {...NAMES[scene]} lit={now && !now.broken ? now.stage.lit : []} warm={now?.broken ? now.stage.lit : []}
          alt={{ board: 'The main board of a laptop with its processor, firmware chip, storage and voltage converters.', package: 'The processor with two memory chips beside it.', whole: 'The floor of the processor chip with its cores, caches and GPU.' }[scene]} />
        <LiveWorks<Notebook>
          file="live/laptop" alt="An open laptop. The key in its upper right corner switches it on." at={[0, 4, -1.6]} eye={[-3.3, 16.4, 22.6]}
          make={(world, file, small) => new Notebook(world, file, small, POWER)} onReady={setWorks} onTap={start}
          words={off ? [{ key: POWER, text: 'Switch on', tap: { label: 'Switch the laptop on', run: start } }] : []}
          flat={<Laptop alt="An open laptop.">{PAGES[shows]}</Laptop>}
        />
      </div>
      <PlayBar steps={steps} last={run.length} unit="Stage" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {!now ? 'The laptop is off. Press play, or take one link out of the chain first.' : <><b>{now.stage.name}{now.broken ? ', and the end' : ''}.</b> {now.broken ? now.stage.breaks!.says : now.stage.says}</>}
      </p>
    </section>
  )
}
