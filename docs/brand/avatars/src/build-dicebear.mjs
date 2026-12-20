/*
  The avatar set drawn with DiceBear (core MIT) from styles whose licences
  allow it. Studio (32, 2026-12-20) is the one offered in the picker; the
  earlier 72 in five styles (owner's ask: "a new and really good set") stay
  so saved choices keep working.
  Each picture is a fixed seed, hand-picked from 40 candidates per style for a
  friendly face and a spread of skin tones, on the site's soft tones.

    npm i --no-save @dicebear/core@9.4.3 @dicebear/collection@9.4.3
    node docs/brand/avatars/src/build-dicebear.mjs

  writes client/public/avatars/<id>.svg. Licences and credits:
  docs/brand/avatars/CREDITS.md (Lorelei, Notionists, Shapes: CC0 1.0;
  Toon Head by Johan Melin and Personas by Draftbit: CC BY 4.0, credited
  under the picture chooser).
*/
import { createAvatar } from '@dicebear/core'
import { lorelei, toonHead, notionists, personas, shapes } from '@dicebear/collection'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(fileURLToPath(import.meta.url), '..', '..', '..', '..', '..', 'client', 'public', 'avatars')
const BG = ['e7efff', 'ddf4e9', 'fdf0d9', 'fde7ed', 'eee8fd', 'dff2fa', 'fdebdd']
// Studio (owner, 2026-12-20: "a top quality, decent set"): one style only, black line portraits
// on quiet neutral grounds, clear glasses only (no sunglasses), no gestures or badges, an even
// mix of women and men, hand-picked from 104 candidates (seeds studio-0 … studio-103).
const NEUTRAL = ['ecebe7', 'e4e8ef', 'e8ece6', 'efe9e3', 'e9e6ee', 'e3ecee']

export const GROUPS = [
  {
    group: 'studio',
    style: notionists,
    key: 'studio',
    bg: NEUTRAL,
    opts: { glasses: ['variant03', 'variant08', 'variant11'], glassesProbability: 20, beardProbability: 12, gestureProbability: 0, bodyIconProbability: 0 },
    picks: [4,  0,  7,  2,  10,  9,  11,  12,  18,  13,  31,  21,  33,  22,  40,  29,  44,  36,  50,  43,  61,  49,  66,  55,  75,  59,  81,  71,  90,  82,  99,  91],
    ids: ['aanya',  'advik',  'bhumi',  'chirag',  'esha',  'darsh',  'inaya',  'faiz',  'gargi',  'hiren',  'kashvi',  'jatin',  'mahi',  'lakshya',  'yamini',  'naveen',  'oviya',  'parth',  'rhea',  'samar',  'alina',  'ujjwal',  'trisha',  'wasim',  'vani',  'zubin',  'bina',  'aryan',  'ekta',  'devansh',  'latika',  'kunal'],
  },
  {
    group: 'sketch',
    style: lorelei,
    key: 'lorelei',
    opts: { mouth: ['happy01', 'happy02', 'happy03', 'happy04', 'happy05', 'happy06', 'happy07', 'happy08', 'happy09', 'happy10'], skinColor: ['f6d7bd', 'eab38f', 'c98c63', '9d6744', '6f4530'], hairColor: ['1f1a17', '3b2a20', '6b3f22'] },
    picks: [1, 2, 3, 5, 6, 10, 13, 14, 16, 17, 19, 20, 22, 25, 32, 33],
    ids: ['aarav', 'aditi', 'akash', 'alia', 'amara', 'anika', 'arnav', 'avni', 'bhavya', 'chetan', 'dhruv', 'diya', 'eshan', 'gauri', 'gita', 'hari'],
  },
  {
    group: 'warm',
    style: toonHead,
    key: 'toonHead',
    opts: { mouth: ['smile', 'laugh'], eyes: ['happy', 'wide', 'humble', 'wink'], eyebrows: ['happy', 'neutral', 'raised'], beardProbability: 20 },
    picks: [0, 4, 5, 6, 7, 10, 11, 13, 14, 16, 17, 21, 23, 26, 30, 32],
    ids: ['indira', 'isha', 'jai', 'jiya', 'kavya', 'keshav', 'kiran', 'laila', 'madhav', 'manav', 'maya', 'mohan', 'naina', 'neel', 'nisha', 'ojas'],
  },
  {
    group: 'line',
    style: notionists,
    key: 'notionists',
    opts: { gestureProbability: 0, bodyIconProbability: 25, glassesProbability: 15, beardProbability: 12 },
    picks: [0, 1, 4, 8, 10, 11, 13, 14, 15, 19, 26, 29, 30, 33, 36, 39],
    ids: ['pari', 'pooja', 'pranav', 'rahul', 'rani', 'reva', 'rishi', 'riya', 'rudra', 'saanvi', 'sahil', 'sara', 'shaan', 'shreya', 'siddh', 'sita'],
  },
  {
    group: 'pop',
    style: personas,
    key: 'personas',
    opts: { mouth: ['smile', 'bigSmile', 'smirk'], eyes: ['open', 'happy', 'wink'], hair: ['long', 'sideShave', 'shortCombover', 'curlyHighTop', 'bobCut', 'curly', 'pigtails', 'curlyBun', 'buzzcut', 'bobBangs', 'bunUndercut', 'fade', 'straightBun', 'extraLong'], hairColor: ['362c47', '6c4545', '2a1f1a', '4a3226'] },
    picks: [1, 3, 5, 7, 8, 9, 11, 12, 15, 17, 21, 26, 27, 32, 36, 38],
    ids: ['suhana', 'tanvi', 'tanya', 'uday', 'uma', 'varun', 'veda', 'vivaan', 'yash', 'zoya', 'abhay', 'bela', 'charu', 'daksh', 'ela', 'farah'],
  },
  {
    group: 'abstract',
    style: shapes,
    key: 'shapes',
    opts: { shape1Color: ['2257c9', '0a7a54', 'b84a06', '6339cc', 'c11f47', '08709c'], shape2Color: ['f2b84b', '7fd1ae', 'f49a7a', 'b9a6f5', '8fc5f0'], shape3Color: ['16171a', 'ffffff'] },
    picks: [0, 1, 2, 3, 4, 5, 6, 7],
    ids: ['orbit', 'prism', 'delta', 'sigma', 'vector', 'pixel', 'quark', 'helix'],
  },
]

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let n = 0
  // `node build-dicebear.mjs studio` writes one group only.
  const only = process.argv[2]
  for (const g of GROUPS.filter((x) => !only || x.group === only)) {
    g.picks.forEach((i, k) => {
      // The candidate seed and colour rotation used when the set was chosen.
      const bg = g.bg ?? BG
      const svg = createAvatar(g.style, { seed: `${g.key}-${i}`, backgroundColor: [bg[i % bg.length]], ...g.opts })
        .toString()
      writeFileSync(join(OUT, `${g.ids[k]}.svg`), svg)
      n++
    })
  }
  console.log(`wrote ${n} avatars to ${OUT}`)
}
