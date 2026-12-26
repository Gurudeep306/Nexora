/* The sample databases, by name. A file begins with its title and one line about it. */
const FILES = import.meta.glob<string>('./data/*.sql', { query: '?raw', import: 'default' })

export interface Dataset {
  name: string
  title: string
  about: string
  sql: string
}
export const DATASETS = Object.keys(FILES).map((f) => f.replace(/^.*\/|\.sql$/g, ''))

const loaded = new Map<string, Promise<Dataset>>()
export function dataset(name: string): Promise<Dataset> {
  if (!loaded.has(name))
    loaded.set(
      name,
      FILES[`./data/${name}.sql`]().then((sql) => {
        const [title, about] = sql.split('\n').map((l) => l.replace(/^--\s*/, ''))
        return { name, title, about, sql }
      }),
    )
  return loaded.get(name)!
}
