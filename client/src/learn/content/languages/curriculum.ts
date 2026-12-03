import type { PlLang } from './langs'

/*
 * The Programming Languages course, unit by unit (docs/languages/CURRICULUM.md
 * explains each choice). Topic ids start with pl-; a topic for some languages
 * only lists them in `langs`.
 */
export interface PlTopicInfo {
  id: string
  title: string
  blurb: string
  langs?: PlLang[]
}
export interface PlUnit {
  id: string
  title: string
  summary: string
  topics: PlTopicInfo[]
}

export const PL_CURRICULUM: PlUnit[] = []
