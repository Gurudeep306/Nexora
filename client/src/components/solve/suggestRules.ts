/**
 * Whether the text left of the cursor asks for the members of something:
 * "xs.", "it->" or "std::". A single ":" ends a line ("while n > 0:",
 * "case 1:") and a single ">" compares, so the list stays shut after them:
 * open, it would take the Enter that should start the next line.
 */
export function opensMembers(before: string): boolean {
  return /(\.|->|::)$/.test(before)
}
