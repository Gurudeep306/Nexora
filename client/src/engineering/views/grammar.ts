/*
  Nexora Engineering: the visual grammar (docs/engineering/VISUALS.md §2).

  The same thing always looks the same, in every lesson and every view, so a
  learner reads a new scene at once. Every view takes its actors' icons, its
  chips and its state styles from here; tests/engineering-grammar.test.js
  fails if a view imports an icon set directly or an actor kind has no entry.

  Colours are the site's tokens only (accent for the current item, the state
  colours for outcomes); tones are Nexora Motion's, so a view hands them
  straight to the animation library.
*/
import { AppWindow, Ban, Boxes, Database, FileCode, ListOrdered, MemoryStick, Server, type IconComponent } from '../adapters/icons.ts'
import type { Tone } from '@/motion/model'

/** Every kind of actor a view can draw (VISUALS.md §2: browser, server, cache, database, queue, file, service). */
export type ActorKind = 'browser' | 'server' | 'cache' | 'database' | 'queue' | 'file' | 'service'

export interface ActorStyle {
  /** The one icon this kind has in the whole course (lucide, drawn in the quiet style). */
  icon: IconComponent
  /** The icon's name, for tests and for screen readers' descriptions. */
  iconName: string
  /** What a screen reader says the actor is ("the server"). */
  noun: string
}

/** Actors are solid boxes (`ui-solid`) with one quiet icon and their name. */
export const ACTORS: Record<ActorKind, ActorStyle> = {
  browser: { icon: AppWindow, iconName: 'AppWindow', noun: 'browser' },
  server: { icon: Server, iconName: 'Server', noun: 'server' },
  cache: { icon: MemoryStick, iconName: 'MemoryStick', noun: 'cache' },
  database: { icon: Database, iconName: 'Database', noun: 'database' },
  queue: { icon: ListOrdered, iconName: 'ListOrdered', noun: 'queue' },
  file: { icon: FileCode, iconName: 'FileCode', noun: 'file' },
  service: { icon: Boxes, iconName: 'Boxes', noun: 'service' },
}

/** The site's colour tokens a view may use (CSS custom properties). */
export const TOKENS = {
  accent: 'var(--color-accent-brand)',
  success: 'var(--color-state-success)',
  warning: 'var(--color-state-warning)',
  error: 'var(--color-state-error)',
  info: 'var(--color-state-info)',
  muted: 'var(--color-text-muted)',
  surface: 'var(--color-bg-surface)',
} as const

/** What a status chip means: only outcomes take a state colour. */
export type Outcome = 'success' | 'neutral' | 'warning' | 'error'

/** A response's outcome from its status code: 2xx success, 3xx neutral (a redirect is not a result), 4xx and 5xx error. */
export function outcomeOf(status: number): Outcome {
  if (status >= 200 && status < 300) return 'success'
  if (status >= 400) return 'error'
  return 'neutral'
}

export interface Chip {
  /** The words on the chip ("POST /orders", "303 See Other"). */
  text: string
  /** Motion tone: requests stay neutral; responses take their outcome's tone. */
  tone: Tone
}

const OUTCOME_TONE: Record<Outcome, Tone> = { success: 'done', neutral: 'base', warning: 'warn', error: 'error' }

/** A request: an arrow from sender to receiver with a filled chip for its method and path. */
export function requestChip(method: string, path: string): Chip {
  return { text: `${method.toUpperCase()} ${path}`, tone: 'base' }
}

/** A response: a return arrow with a chip for its status, coloured only by outcome. */
export function responseChip(status: number, reason: string): Chip {
  return { text: reason ? `${status} ${reason}` : String(status), tone: OUTCOME_TONE[outcomeOf(status)] }
}

/** The states anything in a view can be in, and how each is drawn. */
export type State = 'current' | 'waiting' | 'blocked' | 'changed' | 'risk' | 'done' | 'idle'

export interface StateStyle {
  /** Motion tone for the box. */
  tone: Tone
  /** A slow pulse (off under reduced motion; never a dashed outline). */
  pulse?: boolean
  /** Blocked or refused: an icon and a word as well as the colour (colour is never the only signal). */
  icon?: IconComponent
  word?: string
}

export const STATES: Record<State, StateStyle> = {
  /** The current item: the accent, one item at a time. */
  current: { tone: 'active' },
  /** Waiting or pending: the muted fill with a slow, reduced-motion-safe pulse. */
  waiting: { tone: 'muted', pulse: true },
  /** Blocked or refused: the error colour plus an icon and a word ("Blocked: CORS"). */
  blocked: { tone: 'error', icon: Ban, word: 'Blocked' },
  /** A value that changed: Motion cross-fades it and glows once, then it rests. */
  changed: { tone: 'focus' },
  /** May break: the warning colour (the Project map's "What breaks if I change this?"); the card and the list say it in words too. */
  risk: { tone: 'warn' },
  done: { tone: 'done' },
  idle: { tone: 'base' },
}

/** The one small label on every stage's top edge, same place and look everywhere. */
export type Provenance = 'Live' | 'Recorded' | 'Model'

/** Which way time runs: down in sequence views (Wire), left to right in timelines. */
export const TIME = { sequence: 'down', timeline: 'right' } as const
