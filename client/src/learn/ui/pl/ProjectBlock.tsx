import { X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/sc/tabs'
import type { PlLang } from '../../content/languages/langs'
import { Inline } from '../../md'
import { CodeText } from './Code'
import { Beat, FromPack } from './packs'

/** Source files get the language's colours; go.mod, package.json and the like are plain text. */
const SOURCE = /\.(c|h|cpp|hpp|java|py|js|mjs|cjs|ts|go|rs|cs|kt|swift)$/

/** A compiler marks the place with ^ under the line, and a test tool draws ===== rules. Wrapped, both read as noise, so that output scrolls. */
const POINTS = /^[\s|~+]*\^|^([=-])\1{40,}$/m

/** A program of several files: a tab for each, then the commands that build and run it and what they said (recorded). */
export function ProjectBlock({ id, title, say }: { id: string; title: string; say?: string }) {
  return (
    <FromPack pick={(p) => p.projects?.[id]} title={title} height={320}>
      {(p, pack) => (
        <Beat title={title} say={say && <Inline text={say} />} kind="project">
          <div className="plb-card">
            <Tabs key={pack.lang} defaultValue={p.files[0].name} className="plb-files">
              <TabsList className="plb-files-list" aria-label="Files">
                {p.files.map((f) => (
                  <TabsTrigger key={f.name} value={f.name}>
                    {f.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              {p.files.map((f) => (
                <TabsContent key={f.name} value={f.name}>
                  <File name={f.name} code={f.code} lang={pack.lang} />
                </TabsContent>
              ))}
            </Tabs>
            <ol className="plb-run" aria-label="What running it says">
              {p.run.map((r) => (
                <li key={r.cmd}>
                  <p className="plb-cmd">
                    {r.fails && <Icon icon={X} size={16} />}
                    <code>{r.cmd}</code> {r.fails ? 'stops with an error' : r.out ? 'says' : 'says nothing: all is well'}
                  </p>
                  {r.out && (
                    <pre className="plb-out" data-points={POINTS.test(r.out) || undefined} tabIndex={0} aria-label={`What ${r.cmd} says`}>
                      {r.out.trimEnd()}
                    </pre>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </Beat>
      )}
    </FromPack>
  )
}

function File({ name, code, lang }: { name: string; code: string; lang: PlLang }) {
  if (SOURCE.test(name)) return <CodeText code={code} lang={lang} />
  return (
    <pre className="plb-code" tabIndex={0} aria-label={name}>
      <code>{code.trimEnd()}</code>
    </pre>
  )
}
