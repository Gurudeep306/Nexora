/**
 * The NexoraGuru avatar set, shipped as static SVGs in client/public/avatars/<id>.svg.
 * The 2026-12 set comes first: 72 pictures in five groups (Sketch, Warm, Line, Pop,
 * Abstract) drawn with DiceBear from openly licensed styles and hand-picked
 * (docs/brand/avatars/src/build-dicebear.mjs, credits in docs/brand/avatars/CREDITS.md).
 * The earlier 32 (Portraits and Clay; docs/brand/avatars/src/) stay, so saved choices
 * keep working. A choice is stored in `users.avatar` as "set:<id>". Anything else
 * resolves to a deterministic default picked from the username out of the Sketch
 * group, so every user always has a picture and it is the same on every device.
 *
 * Keep AVATAR_SET in sync with src/avatar-set.js (the server's copy used for
 * validation and the lazy migration); tests/avatar-set.test.js checks both
 * against the SVG files.
 */

export const AVATAR_SET = [
  { id: 'aarav', group: 'sketch' },
  { id: 'aditi', group: 'sketch' },
  { id: 'akash', group: 'sketch' },
  { id: 'alia', group: 'sketch' },
  { id: 'amara', group: 'sketch' },
  { id: 'anika', group: 'sketch' },
  { id: 'arnav', group: 'sketch' },
  { id: 'avni', group: 'sketch' },
  { id: 'bhavya', group: 'sketch' },
  { id: 'chetan', group: 'sketch' },
  { id: 'dhruv', group: 'sketch' },
  { id: 'diya', group: 'sketch' },
  { id: 'eshan', group: 'sketch' },
  { id: 'gauri', group: 'sketch' },
  { id: 'gita', group: 'sketch' },
  { id: 'hari', group: 'sketch' },
  { id: 'indira', group: 'warm' },
  { id: 'isha', group: 'warm' },
  { id: 'jai', group: 'warm' },
  { id: 'jiya', group: 'warm' },
  { id: 'kavya', group: 'warm' },
  { id: 'keshav', group: 'warm' },
  { id: 'kiran', group: 'warm' },
  { id: 'laila', group: 'warm' },
  { id: 'madhav', group: 'warm' },
  { id: 'manav', group: 'warm' },
  { id: 'maya', group: 'warm' },
  { id: 'mohan', group: 'warm' },
  { id: 'naina', group: 'warm' },
  { id: 'neel', group: 'warm' },
  { id: 'nisha', group: 'warm' },
  { id: 'ojas', group: 'warm' },
  { id: 'pari', group: 'line' },
  { id: 'pooja', group: 'line' },
  { id: 'pranav', group: 'line' },
  { id: 'rahul', group: 'line' },
  { id: 'rani', group: 'line' },
  { id: 'reva', group: 'line' },
  { id: 'rishi', group: 'line' },
  { id: 'riya', group: 'line' },
  { id: 'rudra', group: 'line' },
  { id: 'saanvi', group: 'line' },
  { id: 'sahil', group: 'line' },
  { id: 'sara', group: 'line' },
  { id: 'shaan', group: 'line' },
  { id: 'shreya', group: 'line' },
  { id: 'siddh', group: 'line' },
  { id: 'sita', group: 'line' },
  { id: 'suhana', group: 'pop' },
  { id: 'tanvi', group: 'pop' },
  { id: 'tanya', group: 'pop' },
  { id: 'uday', group: 'pop' },
  { id: 'uma', group: 'pop' },
  { id: 'varun', group: 'pop' },
  { id: 'veda', group: 'pop' },
  { id: 'vivaan', group: 'pop' },
  { id: 'yash', group: 'pop' },
  { id: 'zoya', group: 'pop' },
  { id: 'abhay', group: 'pop' },
  { id: 'bela', group: 'pop' },
  { id: 'charu', group: 'pop' },
  { id: 'daksh', group: 'pop' },
  { id: 'ela', group: 'pop' },
  { id: 'farah', group: 'pop' },
  { id: 'orbit', group: 'abstract' },
  { id: 'prism', group: 'abstract' },
  { id: 'delta', group: 'abstract' },
  { id: 'sigma', group: 'abstract' },
  { id: 'vector', group: 'abstract' },
  { id: 'pixel', group: 'abstract' },
  { id: 'quark', group: 'abstract' },
  { id: 'helix', group: 'abstract' },
  { id: 'asha', group: 'portraits' },
  { id: 'vikram', group: 'portraits' },
  { id: 'meera', group: 'portraits' },
  { id: 'rohan', group: 'portraits' },
  { id: 'fatima', group: 'portraits' },
  { id: 'kabir', group: 'portraits' },
  { id: 'priya', group: 'portraits' },
  { id: 'harpreet', group: 'portraits' },
  { id: 'tara', group: 'portraits' },
  { id: 'nikhil', group: 'portraits' },
  { id: 'ishita', group: 'portraits' },
  { id: 'yusuf', group: 'portraits' },
  { id: 'ananya', group: 'portraits' },
  { id: 'sameer', group: 'portraits' },
  { id: 'divya', group: 'portraits' },
  { id: 'raghav', group: 'portraits' },
  { id: 'mira', group: 'clay' },
  { id: 'kai', group: 'clay' },
  { id: 'noor', group: 'clay' },
  { id: 'arjun', group: 'clay' },
  { id: 'zara', group: 'clay' },
  { id: 'leo', group: 'clay' },
  { id: 'sana', group: 'clay' },
  { id: 'dev', group: 'clay' },
  { id: 'ivy', group: 'clay' },
  { id: 'omar', group: 'clay' },
  { id: 'hana', group: 'clay' },
  { id: 'ravi', group: 'clay' },
  { id: 'ama', group: 'clay' },
  { id: 'theo', group: 'clay' },
  { id: 'lina', group: 'clay' },
  { id: 'jay', group: 'clay' },
] as const

export type AvatarId = (typeof AVATAR_SET)[number]['id']

const IDS = new Set<string>(AVATAR_SET.map((a) => a.id))
export const isAvatarId = (v: string): v is AvatarId => IDS.has(v)

/** FNV-1a over the lower-cased username. Must match src/avatar-set.js. */
function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export const AVATAR_GROUPS = [
  { id: 'sketch', name: 'Sketch' },
  { id: 'warm', name: 'Warm' },
  { id: 'line', name: 'Line' },
  { id: 'pop', name: 'Pop' },
  { id: 'abstract', name: 'Abstract' },
  { id: 'portraits', name: 'Portraits' },
  { id: 'clay', name: 'Clay' },
] as const

/** New accounts get a Sketch picture (the first group), picked from the username. */
const DEFAULT_POOL = AVATAR_SET.filter((a) => a.group === 'sketch')

/** The avatar a user gets until they pick one. */
export function defaultAvatarId(seed: string | null | undefined): AvatarId {
  return DEFAULT_POOL[hash(String(seed ?? '').toLowerCase()) % DEFAULT_POOL.length].id
}

/** The set id a stored `users.avatar` value points at, or the user's default. */
export function resolveAvatarId(value: string | null | undefined, seed: string | null | undefined): AvatarId {
  const m = /^set:([a-z]+)$/.exec(value ?? '')
  return m && isAvatarId(m[1]) ? m[1] : defaultAvatarId(seed)
}

export const formatAvatar = (id: AvatarId) => `set:${id}`

/** A neutral label for screen readers (avatars have no names): "Avatar 7". */
/** The picture's own name ("Aarav"), used for its label in the picker. */
export const avatarName = (id: AvatarId) => `${id.charAt(0).toUpperCase()}${id.slice(1)}`

export const avatarSetUrl = (id: AvatarId) => `${import.meta.env.BASE_URL}avatars/${id}.svg`

/** True for values that are an image location (an uploaded photo), not a set id. */
export const isImageUrl = (v: string | null | undefined): v is string => !!v && /^(https?:|data:|blob:|\/)/.test(v)

/**
 * The picture to show for a person, the same everywhere on the site (owner, 2026-12-19: "make sure the
 * profile info is present across the website"): their uploaded photo, else the set picture they chose,
 * else null (the caller draws their initials).
 */
export function personPicture(u: { avatar_url?: unknown; avatar?: unknown } | null | undefined): string | null {
  const url = typeof u?.avatar_url === 'string' ? u.avatar_url : null
  if (isImageUrl(url)) return url
  const avatar = typeof u?.avatar === 'string' ? u.avatar : null
  if (isImageUrl(avatar)) return avatar
  const m = /^set:([a-z]+)$/.exec(avatar ?? '')
  return m && isAvatarId(m[1]) ? avatarSetUrl(m[1]) : null
}
