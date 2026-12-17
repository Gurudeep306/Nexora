// Every number the site says about itself comes from here (written by scripts/site/counts.mjs,
// checked by tests/site-counts.test.js). Never type a count into a page.
import counts from './site-counts.json'

const fmt = (n: number) => n.toLocaleString('en-IN')

export const SITE_COUNTS = counts

const g = counts.gate.all
const c = counts.courses

/** "3,987" */
export const gateQuestions = fmt(g.questions)
/** "1,398" */
export const lessons = fmt(c.lessons)
/** "1,398 lessons across 66 subjects" */
export const lessonsLine = `${fmt(c.lessons)} lessons across ${c.subjects} subjects`
/** "1,398 lessons in 348 chapters" */
export const lessonsChapters = `${fmt(c.lessons)} lessons in ${c.chapters} chapters`
/** "66 subjects" */
export const subjects = `${c.subjects} subjects`

const ci = counts.gate.cseIt
const da = counts.gate.da
/** "3,792 questions from 51 GATE CSE and IT papers, 1991 to 2026" */
export const cseItLine = `${fmt(ci.questions)} questions from ${ci.papers} GATE CSE and IT papers, ${ci.from} to ${ci.to}`
/** "3,792 CSE and IT questions from 51 papers, 1991 to 2026" */
export const cseItShort = `${fmt(ci.questions)} CSE and IT questions from ${ci.papers} papers, ${ci.from} to ${ci.to}`
/** "195 questions from 3 papers" */
export const daLine = `${fmt(da.questions)} questions from ${da.papers} papers`
