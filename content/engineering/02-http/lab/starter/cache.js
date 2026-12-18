// isFresh(headers, age): may a private cache answer from this stored response without asking the server?
// headers: the stored response's header fields, names in lower case; age: its current age in seconds.
export function isFresh(headers, age) {
  return false
}
