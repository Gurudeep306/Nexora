// The password rule, as the server enforces it (src/pwned.js): at least 8 characters, at most 200,
// never a common or breached password (only the server can check that one).
export const MIN_PASSWORD = 8
export const MAX_PASSWORD = 200
export const passwordTooShort = (p: string) => p.length < MIN_PASSWORD
export const SHORT_MESSAGE = `Use a password of at least ${MIN_PASSWORD} characters.`
