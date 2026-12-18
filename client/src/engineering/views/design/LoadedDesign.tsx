/*
  The code design view read here in the browser: the files' classes through
  the Project map (web-tree-sitter, fetched only now), then the view. Used by
  the stage (a lesson's own files), the gallery and the Design Studio's zoom
  from a service to its classes.
*/
import { useEffect, useState } from '../../adapters/react.ts'
import { translator } from '../../i18n/index.ts'
import { ProjectMap } from '../../engines/map/core/map.ts'
import { browserGrammars } from '../../engines/map/grammars.ts'
import type { Design } from '../../engines/map/core/design.ts'
import type { ChangeSide } from '../../design/smells.ts'
import { CodeDesignView, type CodeDesignViewProps } from '../CodeDesignView.tsx'

async function designOf(files: Record<string, string>): Promise<Design> {
  return (await ProjectMap.read({ files }, browserGrammars())).design()
}

export function LoadedDesign({ files, change, ...view }: Omit<CodeDesignViewProps, 'design' | 'change'> & { files: Record<string, string>; change?: { before: Record<string, string>; after: Record<string, string> } }) {
  const t = translator(view.lang)
  const [read, setRead] = useState<{ design: Design; change?: { before: ChangeSide; after: ChangeSide } } | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    ;(async () => {
      const design = await designOf(files)
      const sides = change ? { before: { files: change.before, design: await designOf(change.before) }, after: { files: change.after, design: await designOf(change.after) } } : undefined
      if (live) setRead({ design, change: sides })
    })().catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [files, change])
  if (failed) return <p className="cd-quiet" role="alert">{t('eng.ui.map.read-failed')}</p>
  if (!read) return <p className="cd-quiet" role="status">{t('eng.ui.map.reading')}</p>
  return <CodeDesignView {...view} design={read.design} change={read.change} />
}
