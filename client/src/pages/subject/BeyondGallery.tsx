/*
  The extra part of a course on its own page: one picture for each chapter past the syllabus, and the lesson that
  tells it all in one go. Only subjects listed here have one; a chapter that is not in the book is left out.
*/
import { Link } from 'react-router-dom'
import type { BookChapter } from './subjectData'

interface Tile { chapter: string; picture: string; title: string; line: string }
const GALLERIES: Record<string, { title: string; line: string; film: { lesson: string; picture: string; title: string; line: string }; tiles: Tile[] }> = {
  coa: {
    title: 'After the syllabus: how computers became what they are',
    line: 'Not needed for GATE. Open a laptop, stand inside a chip, and see how each idea of the course looks in a machine of today.',
    film: { lesson: 'the-whole-story', picture: '/coa/home/story.webp', title: 'The whole story, in 14 acts', line: 'One job, a million additions, from a brass wheel in 1642 to a hall of computers in 2026.' },
    tiles: [
      { chapter: '13-how-computers-evolved', picture: '/coa/home/evolution.webp', title: 'From wheels to chips', line: 'Relay, valve, transistor, chip' },
      { chapter: '14-inside-todays-cpu', picture: '/coa/home/cpu.webp', title: 'Inside a CPU of today', line: 'Many instructions at once, out of order' },
      { chapter: '15-inside-a-gpu', picture: '/coa/home/gpu.webp', title: 'Inside a GPU', line: 'From a triangle to pictures and AI' },
      { chapter: '16-memory-today', picture: '/coa/home/memory.webp', title: 'Memory today', line: 'DDR5, memory towers, flash' },
      { chapter: '17-how-a-chip-is-made', picture: '/coa/home/making.webp', title: 'How a chip is made', line: 'Sand, light and a thousand steps' },
      { chapter: '18-todays-computer', picture: '/coa/home/today.webp', title: 'A computer of today', line: 'Open a laptop, down to one transistor' },
    ],
  },
}

export function BeyondGallery({ subject, chapters }: { subject: string; chapters: BookChapter[] }) {
  const g = GALLERIES[subject]
  if (!g) return null
  const tiles = g.tiles.flatMap((t) => {
    const c = chapters.find((x) => x.id === t.chapter)
    const to = c?.lessons.find((l) => l.href)?.href
    return c && to ? [{ ...t, to, n: c.n, lessons: c.lessons.length }] : []
  })
  const film = chapters.flatMap((c) => c.lessons).find((l) => l.id === g.film.lesson)?.href
  if (!tiles.length) return null
  return (
    <section className="sj-beyond" aria-labelledby="sj-beyond-h">
      <h2 id="sj-beyond-h" className="sj-beyond-h">{g.title}</h2>
      <p className="sj-beyond-line">{g.line}</p>
      <div className="sj-beyond-grid">
        {film && (
          <Link className="sj-shot sj-shot-film" to={film}>
            <img src={g.film.picture} alt="" width={1440} height={600} loading="lazy" decoding="async" />
            <span className="sj-shot-words">
              <span className="sj-shot-title">{g.film.title}</span>
              <span className="sj-shot-line">{g.film.line}</span>
            </span>
          </Link>
        )}
        {tiles.map((t) => (
          <Link key={t.chapter} className="sj-shot" to={t.to}>
            <img src={t.picture} alt="" width={800} height={500} loading="lazy" decoding="async" />
            <span className="sj-shot-words">
              <span className="sj-shot-title">{t.title}</span>
              <span className="sj-shot-line">{t.line}</span>
              <span className="sj-shot-n">Chapter {t.n}, {t.lessons} lessons</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
