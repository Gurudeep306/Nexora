# Lecture mode and notes in your language

Owner's brief (2026-12-03): notes in many languages, with Hinglish; a speaker
that teaches the whole lesson aloud, one part after another, with the
animations playing as it explains them; a fluent, human-sounding voice in
every language; better explanations of the animations. "Make it the best."

Decisions (owner, 2026-12-03): **English, Hinglish and Hindi first**, then
Tamil, Telugu, Marathi, Bengali, Kannada, Malayalam and Gujarati. **Free open
voices** made once on a free GPU (Indic Parler-TTS, Apache-2.0). **Operating
Systems first.**

## What a student sees

1. **Language** (reader toolbar, beside width and focus): English · Hinglish ·
   हिंदी. The whole lesson switches: prose, headings, callouts, animation
   titles, step captions and the text alternative. Maths, code, numbers,
   question ids and animation drawings stay the same. Remembered per device.
   A lesson not yet translated says so and stays in English.
2. **Lecture** (one button in the lesson header). A player docks at the
   bottom of the reader:
   - The teacher's voice teaches the lesson section by section. It is a
     lecture written to be heard (short sentences, "dekho", "notice"), not
     the page read word for word.
   - The page follows: the section being taught scrolls into view, the
     sentence the teacher is on is marked, the rest of the page dims a
     little.
   - **Animations become the stage.** When the teacher reaches an
     animation, it grows to the centre of the reading column, the page
     dims around it, and every step plays as the teacher explains it, with
     a **spotlight** on the part being talked about (a queue cell, a Gantt
     bar, a table row). The teacher explains *why* each step happens, not
     just what changed.
   - Live subtitles (on/off), speed (0.85×–1.5×), back and forward by part,
     a list of parts to jump to, and keys: Space, ← →, Esc.
   - Students who chose a virtual teacher (Settings → Virtual teacher) can
     see her speak the lecture with lip-sync.
   - Questions are not answered by the lecture; it points at them ("try
     this one before you scroll").
3. **Voice**, best available first:
   1. Recorded lecture audio made once on a GPU (Indic Parler-TTS: natural
      Indian voices for Hindi, Hinglish and Indian English; the same speaker
      in every language). Word timings from forced alignment.
   2. Our own voice server (Kokoro, Indian accent; English and Hindi).
   3. The device's voice.
   The player names which voice is speaking.

## Files

```
content/gate-notes/<subject>/
  _i18n/<lang>/<NN-chapter>/<NN-lesson>.md   translated lesson
  _i18n/<lang>/viz/<scene>.json              translated scene text
  _lecture/<lang>/<lesson-id>.json           the lecture script
```

`<lang>` is `hinglish` (Hindi in Roman letters, English technical terms) or
`hi` (Hindi in Devanagari, English technical terms in Latin letters, as
Indian teachers write them). English lectures use `en`.

### Translated lesson

The English lesson, copied, with only the reading text translated. The
frontmatter holds only `title` and `source` (the English file's hash; the
build warns when the English changed since). Every directive (`:::viz`,
`:::pyq`, …), id, attribute, formula, code block, table number and link
target stays exactly as in English. The build checks this ("parity"): same
blocks in the same order with the same ids and attributes, same headings
count, same formulas, same code. Heading ids come from the English
headings, so links and progress keep working in every language.

### Translated scene text

```json
{ "title": "…", "intro": "…", "captions": ["…", "…"] }
```

One caption per step of the English scene, in order. Labels drawn inside
the animation stay in English (they are short technical terms).

### Lecture script

```json
{
  "version": 1,
  "lesson": "round-robin",
  "lang": "hinglish",
  "parts": [
    { "at": "where-this-fits", "say": "…" },
    { "at": "rr-gantt-viz", "step": 0, "say": "…" },
    { "at": "rr-gantt-viz", "step": 1, "spot": ["rq"], "say": "…", "speak": "…" }
  ]
}
```

- `at`: a heading id or block id of the lesson. Parts follow the lesson's
  order.
- `step`, `spot`: on an animation block, the frame to show and the element
  ids to spotlight (must exist in the scene). Frame 0 is the scene's intro;
  frame k shows the scene's k-th step (the first step is 1, the last is the
  number of steps). A scene may start at 0 or 1 and must reach its last step.
  A later part on the same block without `step` talks over the frame on screen.
- Past-paper blocks are named `pyq-<question id>` (`pyq-cse-2020-cs-50`).
- `say`: what is shown in subtitles; `speak` (optional): what the voice is
  given when it must differ (numbers or symbols written out, Hinglish words
  a voice would mispronounce).
- `quote` (optional): words copied exactly from the lesson section, marked
  on the page while this part plays.

The build checks every script: every `at` exists, parts never go backwards
in the lesson, every main heading is taught, every animation in the lesson
is taught **through every step in order**, spotlights name real elements,
and each part is at most 700 characters.

## Server

`GET /api/gate/notes/:subject/:lesson?lang=hinglish` returns the lesson
with the translated text and scenes merged in, plus `languages` (which
exist for it) and `lectures` (which languages have a script).
`GET /api/gate/notes/:subject/:lesson/lecture?lang=` returns the script and
the recorded audio's address when there is one.

## Audio (phase 3)

A script renders each part on a free Kaggle GPU with Indic Parler-TTS (one
fixed speaker description per language), aligns words with an MIT-licensed
aligner, encodes Opus (~24 kbps, about 11 MB per hour) and uploads to the
server's disk (`LECTURE_AUDIO_DIR`). The manifest per lesson lists each
part's file, length and word times. Parts are cached by a hash of their
text, so editing one part re-renders only that part.

## Writing quality (binding for every writer)

- The lecture is a teacher talking to one student: warm, clear, short
  sentences, one idea at a time, a question to the student now and then,
  then the answer.
- On an animation, every step: say what to look at (with a spotlight),
  what changed, and **why** it had to happen. Tie the numbers on screen to
  the rule. End the animation with the one-line takeaway.
- Hinglish: the way a good Indian teacher speaks in class. Hindi grammar,
  English technical words ("ready queue", "time quantum", "context
  switch"), Roman letters, no forced Sanskrit words.
- Hindi: clear modern Hindi that students read; technical terms stay in
  English (Latin letters), with a Hindi gloss only the first time if it helps.
- Never change a number, formula, answer or claim. Never add facts that
  are not in the English lesson.

## Phases

1. Engine: translations in the build and API, language switch, lecture
   scripts with checks, the lecture player with the animation stage and
   spotlights, voices 2 and 3. Reference lesson: Round robin in English,
   Hinglish and Hindi.
2. All OS lessons in Hinglish and Hindi, with lectures in three languages
   (Mistral writers, the build's checks, review).
3. Recorded natural voices on a free GPU (needs the owner's Kaggle key).
4. The second wave of languages; practice questions translated; other
   subjects.
