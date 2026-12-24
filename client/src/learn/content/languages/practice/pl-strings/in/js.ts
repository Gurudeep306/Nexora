import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'js',
  tasks: {
    station: {
      starter: prog`
// This part reads the line s.
const s = require("fs").readFileSync(0, "utf8").trimEnd();

console.log(s);    // your code here
`,
      idiom: 'A regular expression does it in one go: `s.match(/\\((.*?)\\)/)?.[1] ?? "none"`.',
    },
    surname: {
      starter: prog`
// This part reads the line s.
const s = require("fs").readFileSync(0, "utf8").trimEnd();

console.log(s);    // your code here
`,
      idiom: 'In one line for each name: `name.split(" ").reverse().join(" ")`. It works for single names too.',
    },
    playlist: {
      starter: prog`
// This part reads the songs.
const songs = require("fs").readFileSync(0, "utf8").trim().split(" ");

console.log(songs[0]);    // your code here
`,
      idiom: '`padStart(2, "0")` fills a text up to two characters. Only texts have it, so the number is turned into one.',
    },
    lakhs: {
      starter: prog`
// This part reads the number as a text.
const digits = require("fs").readFileSync(0, "utf8").trimEnd();

console.log(digits);    // your code here
`,
      idiom: 'JavaScript knows the Indian way: `Number(digits).toLocaleString("en-IN")`.',
    },
  },
}
export default pack
