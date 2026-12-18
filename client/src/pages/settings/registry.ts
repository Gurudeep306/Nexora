/*
  Every settings page and every row once (docs/redesign/06 E0): the nav, the
  phone list and the settings search all read this. A row's `id` is the
  element id on its page, so /settings/<page>#<id> lands on it.
*/
export type SettingsPageId =
  | 'profile'
  | 'security'
  | 'notifications'
  | 'privacy'
  | 'appearance'
  | 'learning'
  | 'editor'
  | 'voice'
  | 'judges'
  | 'desktop'
  | 'data'
  | 'danger'

export interface SettingsPageDef {
  id: SettingsPageId
  title: string
  line: string
  group: 'Account' | 'App' | 'Data'
}

export const SETTINGS_PAGES: SettingsPageDef[] = [
  { id: 'profile', title: 'Profile', line: 'Your picture, name, username and email.', group: 'Account' },
  { id: 'security', title: 'Sign-in and security', line: 'Password, passkeys, connected accounts and your devices.', group: 'Account' },
  { id: 'notifications', title: 'Notifications', line: 'Choose what reaches you, and when.', group: 'Account' },
  { id: 'privacy', title: 'Privacy', line: 'Who sees you, and who can reach you.', group: 'Account' },
  { id: 'appearance', title: 'Appearance', line: 'Light or dark, text size, reading font, motion and links.', group: 'App' },
  { id: 'learning', title: 'Learning', line: 'Your daily goal, your GATE paper and keyboard shortcuts.', group: 'App' },
  { id: 'editor', title: 'Editor', line: 'How the code editor looks and behaves.', group: 'App' },
  { id: 'voice', title: 'Voice and Guru', line: 'The voice that reads to you, and Guru on this device.', group: 'App' },
  { id: 'judges', title: 'Judge accounts', line: 'Link your accounts on other judges and bring in what you solved.', group: 'App' },
  { id: 'desktop', title: 'Desktop app', line: 'NexoraGuru for Mac and Windows.', group: 'App' },
  { id: 'data', title: 'Your data', line: 'Download what you have done, and sync your solves.', group: 'Data' },
  { id: 'danger', title: 'Danger zone', line: 'Reset your progress or delete your account.', group: 'Data' },
]

export const PAGE_IDS = new Set<string>(SETTINGS_PAGES.map((p) => p.id))

export interface SettingsRow {
  id: string
  page: SettingsPageId
  title: string
  keywords: string[]
}

export const SETTINGS_ROWS: SettingsRow[] = [
  { id: 'picture', page: 'profile', title: 'Picture', keywords: ['avatar', 'photo', 'image'] },
  { id: 'about', page: 'profile', title: 'Name, bio and links', keywords: ['display name', 'name', 'bio', 'links', 'website', 'profile'] },
  { id: 'account', page: 'profile', title: 'Username', keywords: ['username', 'handle', 'rename', 'change username'] },
  { id: 'email', page: 'profile', title: 'Email', keywords: ['email', 'mail', 'address'] },
  { id: 'password', page: 'security', title: 'Password', keywords: ['change password', 'set password'] },
  { id: 'passkeys', page: 'security', title: 'Passkeys', keywords: ['passkey', 'fingerprint', 'face', 'touch id', 'windows hello'] },
  { id: 'connected', page: 'security', title: 'Connected sign-in', keywords: ['google', 'github', 'connect', 'disconnect', 'oauth'] },
  { id: 'devices', page: 'security', title: 'Devices', keywords: ['sessions', 'sign out', 'logout', 'other devices'] },
  { id: 'activity', page: 'security', title: 'Recent security activity', keywords: ['history', 'audit', 'events'] },
  { id: 'push', page: 'notifications', title: 'Push to this device', keywords: ['push', 'alerts', 'browser notifications'] },
  { id: 'what', page: 'notifications', title: 'What reaches you', keywords: ['messages', 'mentions', 'calls', 'lectures', 'daily question', 'review due', 'announcements', 'friend requests'] },
  { id: 'quiet', page: 'notifications', title: 'Quiet hours', keywords: ['do not disturb', 'night', 'silence'] },
  { id: 'profile-visibility', page: 'privacy', title: 'Private profile', keywords: ['private', 'profile visible', 'hide profile'] },
  { id: 'messages-from', page: 'privacy', title: 'Who can message you', keywords: ['messages', 'dm', 'chat'] },
  { id: 'online', page: 'privacy', title: 'Show when I am online', keywords: ['online', 'presence', 'status'] },
  { id: 'boards', page: 'privacy', title: 'Show me on leaderboards', keywords: ['leaderboard', 'ranks'] },
  { id: 'hand', page: 'privacy', title: 'New handwritten solutions', keywords: ['handwritten', 'hand', 'solutions', 'shared'] },
  { id: 'mode', page: 'appearance', title: 'Light or dark', keywords: ['theme', 'dark mode', 'light mode'] },
  { id: 'text-size', page: 'appearance', title: 'Text size', keywords: ['font size', 'text size', 'bigger text', 'smaller text', 'zoom'] },
  { id: 'read-font', page: 'appearance', title: 'Reading font', keywords: ['font', 'reading font', 'serif', 'newsreader', 'inter', 'book'] },
  { id: 'motion', page: 'appearance', title: 'Reduce motion', keywords: ['animation', 'motion', 'reduce motion', 'still'] },
  { id: 'underline', page: 'appearance', title: 'Underline links', keywords: ['links', 'underline', 'accessibility'] },
  { id: 'goal', page: 'learning', title: 'Daily goal', keywords: ['daily goal', 'goal', 'target', 'problems a day'] },
  { id: 'gate-paper', page: 'learning', title: 'GATE paper', keywords: ['gate', 'cse', 'da', 'paper', 'exam'] },
  { id: 'single-keys', page: 'learning', title: 'Single-key shortcuts', keywords: ['keyboard', 'shortcuts', 'keys', 'hotkeys'] },
  { id: 'font-size', page: 'editor', title: 'Code font size', keywords: ['editor', 'code font size', 'font size', 'code size'] },
  { id: 'tab-size', page: 'editor', title: 'Tab size', keywords: ['tab', 'indent', 'spaces'] },
  { id: 'word-wrap', page: 'editor', title: 'Word wrap', keywords: ['wrap', 'long lines'] },
  { id: 'minimap', page: 'editor', title: 'Minimap', keywords: ['minimap', 'map'] },
  { id: 'brackets', page: 'editor', title: 'Bracket colours', keywords: ['brackets', 'bracket colors', 'pairs'] },
  { id: 'voice', page: 'voice', title: 'Voice', keywords: ['voice', 'read aloud', 'kokoro', 'speech'] },
  { id: 'judges', page: 'judges', title: 'Linked judges', keywords: ['codeforces', 'codechef', 'atcoder', 'leetcode', 'spoj', 'handle', 'platforms'] },
  { id: 'app-download', page: 'desktop', title: 'Get the app', keywords: ['mac', 'windows', 'download', 'desktop'] },
  { id: 'download', page: 'data', title: 'Download my data', keywords: ['export', 'download', 'json'] },
  { id: 'sync', page: 'data', title: 'Sync solved problems', keywords: ['sync', 'solved', 'import'] },
  { id: 'reset', page: 'danger', title: 'Reset all progress', keywords: ['reset', 'erase progress'] },
  { id: 'delete', page: 'danger', title: 'Delete account', keywords: ['delete account', 'remove account', 'close account'] },
]

/** Settings rows matching a query (title, page or keywords), best first. */
export function searchSettings(q: string): SettingsRow[] {
  const s = q.trim().toLowerCase()
  if (!s) return []
  const pageTitle = new Map(SETTINGS_PAGES.map((p) => [p.id, p.title.toLowerCase()]))
  const score = (r: SettingsRow) => {
    const t = r.title.toLowerCase()
    if (t.startsWith(s)) return 0
    if (t.includes(s)) return 1
    if (r.keywords.some((k) => k.startsWith(s))) return 2
    if (r.keywords.some((k) => k.includes(s))) return 3
    if (pageTitle.get(r.page)?.includes(s)) return 4
    return -1
  }
  return SETTINGS_ROWS.map((r) => ({ r, k: score(r) }))
    .filter((x) => x.k >= 0)
    .sort((a, b) => a.k - b.k)
    .map((x) => x.r)
}

/** Old one-page addresses (?tab=…) and their new pages. */
export const OLD_TABS: Record<string, SettingsPageId> = { account: 'profile', platform: 'judges', prefs: 'learning', danger: 'danger' }
