import { cseItLine, daLine } from '@/lib/siteCounts'

/** The landing's questions, shared by today's page and Nexora Ink's (every number from siteCounts). */
export const FAQ: { q: string; a: string }[] = [
  { q: 'Is NexoraGuru free?', a: 'Yes. Lessons, problems, the judge and the GATE papers cost nothing, and signing up needs no card.' },
  { q: 'Who is it for?', a: 'Anyone learning computer science in India: first-years meeting pointers for the first time, final-years preparing for placements, GATE aspirants, and contest regulars who want to understand what they already use.' },
  { q: 'How much of GATE CSE is here?', a: `${cseItLine}, each with a checked solution and its figures, plus notes, practice, timed tests and spaced review. GATE DA has ${daLine} too.` },
  { q: 'Which languages can I code in?', a: 'The judge runs more than 30. Course solutions come in C++, Java, Python, JavaScript and C.' },
  { q: 'Does it work on a phone?', a: 'Yes. Nothing to install; everything runs in the browser. Lessons, practice and GATE work on a phone. Longer code is kinder on a laptop.' },
]
