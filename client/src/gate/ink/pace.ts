/** GATE's pace: 180 minutes for 65 questions, rounded to 5 minutes (at least 5). */
export const gatePace = (count: number) => Math.max(5, Math.round((count * 180) / 65 / 5) * 5)
