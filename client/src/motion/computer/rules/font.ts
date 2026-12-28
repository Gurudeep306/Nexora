/*
  A small font, as a computer keeps it: eight bytes for each letter, one for each row, the leftmost dot first.
  Written here as five columns of seven dots (the lowest bit is the top one), the form of old text displays.

  Exports: rowsOf, KNOWN.
*/
const COLUMNS: Record<string, string> = {
  A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141413E', E: '7F49494941', F: '7F09090901', G: '3E4149497A', H: '7F0808087F', I: '00417F4100',
  J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F020C027F', N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946',
  S: '2649494932', T: '01017F0101', U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0304780403', Z: '6151494543',
  a: '2054545478', b: '7F48444438', c: '3844444420', d: '384444487F', e: '3854545418', f: '087E090102', g: '0C5252523E', h: '7F08040478', i: '00447D4000',
  j: '2040443D00', k: '7F10284400', l: '00417F4000', m: '7C04180478', n: '7C08040478', o: '3844444438', p: '7C14141408', q: '081414187C', r: '7C08040408',
  s: '4854545420', t: '043F444020', u: '3C4040207C', v: '1C2040201C', w: '3C4030403C', x: '4428102844', y: '0C5050503C', z: '4464544C44',
  0: '3E5149453E', 1: '00427F4000', 2: '4261514946', 3: '2141454B31', 4: '1814127F10', 5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936', 9: '064949291E',
}
export const KNOWN = Object.keys(COLUMNS)

/** The eight bytes of a letter, from the top row to the bottom one. */
export function rowsOf(ch: string): number[] {
  const five = COLUMNS[ch].match(/../g)!.map((h) => parseInt(h, 16))
  return Array.from({ length: 8 }, (_, y) => five.reduce((s, c, x) => s + (Math.floor(c / 2 ** y) % 2) * 2 ** (6 - x), 0))
}
