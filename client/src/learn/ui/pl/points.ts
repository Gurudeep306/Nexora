/** A message with a ^ under the code: its lines stay whole on a phone, or the ^ points at nothing. The same for a test tool's ===== rules. */
export const POINTS = /^[\s|~+]*\^|^([=-])\1{40,}$/m
