/*
  Every Engineering address comes from here (BLUEPRINT.md §5): the hub
  /engineering, a module /engineering/<nn>-<slug>, a lesson
  /engineering/<id>-<slug>. /courses/engineering/… only redirects to these.
*/

export type EngineeringPlace = { lesson: { id: string; slug: string } } | { module: string } | 'home'

export function engineeringHref(place: EngineeringPlace = 'home', hash?: string): string {
  const tail = hash ? `#${encodeURIComponent(hash)}` : ''
  if (place === 'home') return `/engineering${tail}`
  if ('lesson' in place) return `/engineering/${place.lesson.id}-${place.lesson.slug}${tail}`
  return `/engineering/${place.module}${tail}`
}
