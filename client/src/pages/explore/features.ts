/*
  Everything NexoraGuru can do, in one list (the Explore page). Each entry
  says in one line what it does and where it lives, and links straight there.
  Keep it true: only features that exist, at the address they really have.
  Numbers come from lib/siteCounts, never typed in.
*/
import { gateQuestions, SITE_COUNTS } from '@/lib/siteCounts'
import { HUB_OPEN } from '@/pages/engineering/release'

const allGate = SITE_COUNTS.gate.all

export interface Feature {
  id: string
  name: string
  what: string
  where: string
  to: string
  icon: string
  /** Search words beyond the name. */
  tags?: string
  /** Other words people use for it, English or Hinglish (voice → mic, Guru). */
  syn?: string
  /** When it was added (YYYY-MM-DD): shown as "New" for 30 days. */
  added?: string
  /** Needs an account: signed-out visitors are sent to sign in first. */
  account?: true
  /** Opens the voice mic instead of a page. */
  action?: 'voice'
}

/** The six rows Explore shows first (owner's answer 45, 2026-12-17). */
export const MOST_USED: string[] = ['courses', 'gate-practice', 'problems', 'live-room', 'messages', 'gate-review']

export interface FeatureGroup {
  id: string
  title: string
  line: string
  items: Feature[]
}

const ALL_GROUPS: FeatureGroup[] = [
  {
    id: 'learn',
    title: 'Learn',
    line: 'Courses where every idea is animated step by step.',
    items: [
      { id: 'dsa', name: 'DSA course', what: 'Chapters with animations, proofs and problems with editorials in five languages.', where: 'Courses → Data Structures & Algorithms', to: '/courses/dsa', icon: 'learn', tags: 'arrays graphs trees dp' },
      { id: 'languages', name: 'Programming languages', what: 'One course for C, C++, Java, Python, JavaScript, Go and Rust: pick your language and every example runs in it.', where: 'Courses → Languages', to: '/learn/languages', icon: 'learn', tags: 'c cpp java python javascript go rust syntax variables' },
      { id: 'sql-editor', name: 'SQL editor', what: 'Write and run SQL on ready tables: a real PostgreSQL in your browser, clear help with errors, and any query shown step by step.', where: 'Search “SQL editor”', to: '/learn/sql-editor', icon: 'learn', tags: 'sql postgresql database query compiler run select join', syn: 'sql compiler dbms practice', added: '2026-12-26' },
      { id: 'language-sheet', name: 'A language on one page', what: 'The syntax of the language you are learning on one sheet, to look up or to print.', where: 'Courses → Languages → a language → On one page', to: '/learn/languages/python?view=sheet', icon: 'learn', tags: 'cheat sheet syntax print pdf reference python c java' },
      { id: 'next-language', name: 'Your next language', what: 'Pick the language you know and the one you want: small jobs side by side, marked same, new words or trap.', where: 'Courses → Languages → Know a language already?', to: '/learn/languages/go?from=python', icon: 'learn', tags: 'compare languages difference python to go java to cpp switch', syn: 'second language transfer' },
      { id: 'subjects', name: 'CS subjects', what: 'Lessons for every subject: your progress, the next lesson, how many marks it carries in GATE, a map of its chapters, a plan and a leaderboard.', where: 'Courses → pick a subject', to: '/courses', icon: 'book', syn: 'notes lessons chapters padhai' },
      { id: 'live-computer', name: 'Inside the computer', what: 'Write a small program and watch it run in live 3D, from a laptop down to one transistor.', where: 'Courses → Computer Organisation → From a laptop to one transistor', to: '/courses/coa/open-a-laptop', icon: 'brain', tags: '3d laptop cpu processor core adder transistor coa', syn: 'computer ke andar', added: '2026-12-29' },
      { id: 'live-machines', name: 'Open a phone, a server, a supercomputer', what: 'Turn real machines in live 3D, pull them apart and watch what happens inside, step by step.', where: 'Courses → Computer Organisation → From phone to supercomputer', to: '/courses/coa/phone-to-supercomputer', icon: 'brain', tags: '3d watch phone laptop server supercomputer hardware parts coa', syn: 'machine ke andar', added: '2026-12-29' },
      { id: 'ai-courses', name: 'AI courses', what: 'From school maths to how big models are built.', where: 'Courses → AI courses', to: '/learn/ai-courses', icon: 'brain' },
      { id: 'engineering', name: 'How Software Works', what: 'From one request to designing whole systems: your own request hop by hop, then the browser, the network, the server and the database, each run live as you read.', where: 'How Software Works (menu, Dock, Courses)', to: '/engineering', icon: 'route', tags: 'software engineering http web server database system design dns tls request', syn: 'nexora engineering engineering system design systems design' },
      { id: 'engineering-labs', name: 'How Software Works labs', what: 'Look up any domain name step by step from the root servers, time your own connection, and use the shop the HTTP lessons run on.', where: 'How Software Works → Labs', to: '/engineering/labs', icon: 'globe', tags: 'dns lookup root server tls timing lab network' },
      { id: 'engineering-daily', name: "How Software Works: today's incident", what: 'One short case a day, the same for everyone, worked out by running the shop; answer it to keep a streak and earn XP.', where: "How Software Works → Today's incident", to: '/engineering/daily', icon: 'calendar', tags: 'daily incident streak xp case debugging' },
      { id: 'engineering-interview', name: 'Interview practice: how software works', what: 'Every interview drill from the How Software Works lessons, the ones you have not answered first.', where: 'How Software Works → Interview practice', to: '/engineering/interview', icon: 'chat', tags: 'interview practice http dns system design questions' },
      { id: 'mirror', name: 'Mirror Run', what: 'Say your approach; it runs beside the lesson’s animation and shows the first step that differs.', where: 'Under any lesson animation', to: '/courses/dsa', icon: 'route', tags: 'voice pseudocode approach' },
      { id: 'listen', name: 'Listen to a lesson', what: 'Lessons read aloud, the spoken word underlined as it goes.', where: 'Any notes or lesson page → Listen', to: '/courses', icon: 'monitor', tags: 'read aloud audio' },
      { id: 'zoom', name: 'Enlarge figures and tables', what: 'Open any table, code block, equation, picture or diagram of a lesson on the whole screen; pinch, + and − to zoom, drag to move.', where: 'Any lesson → the corner of a table or figure (or Enter on it)', to: '/courses', icon: 'image', tags: 'zoom enlarge full screen pinch magnify', syn: 'zoom bada karo' },
      { id: 'highlights', name: 'Highlights and notes', what: 'Highlight any word or sentence on the site and write a note on it.', where: 'Select text on any page', to: '/gate/notebook', icon: 'bookmark', syn: 'notes annotate highlighter', account: true },
      { id: 'videos', name: 'Video explanations', what: 'Record or watch short explanations beside each topic and question — camera, screen, whiteboard or iPad.', where: 'The “Explain” mark beside lesson headings', to: '/courses', icon: 'image', tags: 'record explain' },
      { id: 'courses', name: 'Courses map', what: 'Every subject as a card with your progress and next lesson, or all on one map linked by what each needs first; finished chapters light up.', where: 'Courses', to: '/courses', icon: 'map', syn: 'syllabus map subjects' },
      { id: 'nexus', name: 'Ranks', what: 'Your title track and the leaderboard: mastery grows as you finish lessons and solve.', where: 'Courses → Ranks', to: '/courses?view=ranks', icon: 'nexus' },
    ],
  },
  {
    id: 'code',
    title: 'Practice and code',
    line: 'Problems from every judge, checked in 30+ languages.',
    items: [
      { id: 'problems', name: 'Problems', what: 'Codeforces, CodeChef, AtCoder, LeetCode, SPOJ and more, with filters and sets.', where: 'Problems', to: '/problems', icon: 'problems', syn: 'questions coding practice sawal' },
      { id: 'ai-tests', name: 'AI tests (10+ per problem)', what: 'Made automatically when a problem opens: the examples, corner cases and checked AI tests.', where: 'Solve page → Tests', to: '/problems', icon: 'sparkles', tags: 'testcases generate' },
      { id: 'benchmark', name: 'The benchmark', what: 'A fixed set of 10–12 trusted tests decides “solved”; passing some earns that share.', where: 'Solve page → Submit', to: '/problems', icon: 'target' },
      { id: 'dryrun', name: 'Dry run', what: 'Watch your own code run step by step, with every variable — and an AI that explains any step.', where: 'Solve page → Dry run (Alt+D)', to: '/problems', icon: 'activity', tags: 'trace debug step', syn: 'dry run debugger visualise visualize' },
      { id: 'howitruns', name: 'How it runs', what: 'Your code read, checked, turned into real machine instructions and run.', where: 'Solve page → How it runs', to: '/problems', icon: 'terminal', tags: 'compiler assembly' },
      { id: 'build', name: 'Build mode', what: '“Translate to Python” any time; other changes after Accepted, checked on the examples.', where: 'Solve page → the mic', to: '/problems', icon: 'wand', tags: 'voice translate' },
      { id: 'explainback', name: 'Explain it back', what: 'Explain your accepted solution; a pass counts towards your Nexus mastery.', where: 'Solve page → after Accepted', to: '/problems', icon: 'medal' },
      { id: 'contests', name: 'Contests', what: 'Upcoming contests from every judge, and your own hosted contests.', where: 'Contests', to: '/contests', icon: 'contests' },
      { id: 'workshop', name: 'Workshop', what: 'Write your own problems with tests, and share them.', where: 'Workshop', to: '/workshop', icon: 'workshop', account: true },
      { id: 'analytics', name: 'Analytics', what: 'Your progress, ratings, weak topics and streaks.', where: 'Analytics', to: '/analytics', icon: 'analytics', account: true },
    ],
  },
  {
    id: 'gate',
    title: 'GATE CSE',
    line: 'Past papers with verified solutions, notes and a real exam console.',
    items: [
      { id: 'gate-practice', name: 'GATE past questions', what: `${gateQuestions} questions from ${allGate.papers} papers, ${allGate.from}–${allGate.to}, with verified solutions and figures.`, where: 'GATE → Past questions', to: '/gate/pyqs', icon: 'gate', tags: 'pyq practice papers', syn: 'pyqs previous year questions purane sawal' },
      { id: 'gate-notes', name: 'GATE lessons', what: 'Every subject on your paper, chapter by chapter, with the next lesson and its past questions.', where: 'GATE → Lessons', to: '/gate/lessons', icon: 'book', tags: 'notes chapters syllabus' },
      { id: 'question-bank', name: 'Question bank', what: 'Every worked example, practice question and past GATE question of a subject, searchable in one place.', where: 'A subject page → Questions (Operating Systems, Digital Logic…)', to: '/courses/os?view=questions', icon: 'search', tags: 'examples pyq search database' },
      { id: 'related-questions', name: 'Related questions', what: 'Under every question: worked examples, practice and past GATE questions on the same idea.', where: 'Under any question → Related questions', to: '/gate/practice', icon: 'route', tags: 'similar linked pyq examples' },
      { id: 'gate-tests', name: 'Timed tests', what: 'Mock papers in an exam console like the real one — even answer by voice.', where: 'GATE → Tests', to: '/gate/tests', icon: 'timer', tags: 'cbt mock exam', syn: 'mock test exam cbt' },
      { id: 'gate-predicted-mocks', name: 'Predicted GATE 2027 mocks', what: 'Three best predictions and 100 full mocks for GATE CSE, written from the patterns of past papers, with a step-by-step solution for every question.', where: 'GATE → Tests → Predicted mocks', to: '/gate/tests#predicted', icon: 'target', tags: 'full length mock 2027 prediction cse', syn: 'predicted paper expected questions full mock' },
      { id: 'gate-subject-mock', name: 'Mock by subject or topic', what: 'A timed mock of only the subjects and topics you choose, for as many marks as you want, with filters for type, marks, years and your mistakes.', where: 'GATE → Tests → Build a mock', to: '/gate/tests/build', icon: 'target', tags: 'custom test sectional filters os dbms marks', syn: 'subject wise topic wise mock test' },
      { id: 'gate-review', name: 'Review queue', what: 'Spaced repetition brings back what you are about to forget.', where: 'GATE → Review', to: '/gate/review', icon: 'clock', syn: 'spaced repetition flashcards revise revision', account: true },
      { id: 'gate-daily', name: 'Daily question', what: 'One question a day to keep the streak.', where: 'GATE → Daily', to: '/gate/daily', icon: 'calendar' },
      { id: 'handwritten', name: 'Handwritten solutions', what: 'Write on a tablet or snap your paper with a phone — no sign-in on the device.', where: 'Under any GATE practice question', to: '/gate/practice', icon: 'image', tags: 'tablet phone paper' },
      { id: 'gate-plan', name: 'Study planner', what: 'A week-by-week plan from your exam date and weak spots.', where: 'GATE → Planner', to: '/gate/planner', icon: 'route', account: true },
    ],
  },
  {
    id: 'together',
    title: 'Together',
    line: 'Study with friends, live or in chat.',
    items: [
      { id: 'inbox', name: 'Inbox', what: 'Replies, mentions, invites and missed calls in one list: mark read, snooze until later, or mark done; select several to do them at once.', where: 'The inbox icon in the top bar, or Community → Inbox', to: '/inbox', icon: 'inbox', tags: 'notifications alerts mentions replies snooze', syn: 'notifications alerts bell', account: true },
      { id: 'messages', name: 'Messages', what: 'Chats and groups; share problems, code and questions. Alerts like a phone, even with the site closed.', where: 'The chat icon in the top bar, or Community → Messages', to: '/social?tab=messages', icon: 'messages', tags: 'chat dm notifications', syn: 'chat dm inbox baat', account: true },
      { id: 'live-room', name: 'Study rooms and calls', what: 'Video or voice, several screens, a whiteboard, polls, a shared timer and code pad.', where: 'Live → Start a room', to: '/live', icon: 'live', tags: 'video call zoom', syn: 'video call meet room whiteboard', account: true },
      { id: 'lecture', name: 'Live lectures', what: 'You teach — from your tablet’s board — and many watch, chat and raise a hand.', where: 'Live → Start a room or lecture → Live lecture', to: '/live', icon: 'users', tags: 'broadcast stream teach', account: true },
      { id: 'invite', name: 'Invite to a call', what: 'Friends online get a ring; others get the link. Share by WhatsApp, Telegram or QR.', where: 'In a room → Invite', to: '/live', icon: 'user-plus', account: true },
      { id: 'community', name: 'Community', what: 'Posts, friends, solve rooms and the leaderboard.', where: 'Community', to: '/social', icon: 'social' },
      { id: 'doubts', name: 'Doubts', what: 'Ask a question for everyone to answer; you mark the reply that solved it, and it shows as Solved. Open doubts are one tap away for anyone who wants to help.', where: 'Community → Feed → Doubts', to: '/social?tab=feed&view=doubts', icon: 'social', tags: 'doubt question ask answer solved help', syn: 'doubt sawal question puchho', account: true },
    ],
  },
  {
    id: 'career',
    title: 'Jobs',
    line: 'Real CSE openings from company job feeds, checked every hour.',
    items: [
      { id: 'jobs', name: 'Jobs', what: 'Internships, apprenticeships, fresher and experienced roles in India, remote and abroad, with a Freshers view for people with no experience, read from the companies’ own job feeds. Filter by type, experience, city, pay and more; each opening has its full description and the official Apply link.', where: 'Jobs in the sidebar', to: '/jobs', icon: 'jobs', tags: 'jobs internship apprentice fresher placement career openings hiring', syn: 'naukri job internship placement company vacancy' },
      { id: 'jobs-companies', name: 'Companies hiring', what: 'Every company we read, with its open CSE roles and a hiring timeline of the months it opened them. Follow one to hear when it posts a new opening.', where: 'Jobs → Companies', to: '/jobs/companies', icon: 'jobs', tags: 'companies hiring timeline', syn: 'company list hiring kaun' },
      { id: 'jobs-alerts', name: 'Job alerts', what: 'Save a search such as internships in Pune, or say which skills you know, and hear about new openings that match, as they come or in a Monday summary.', where: 'Jobs → Save search', to: '/jobs', icon: 'jobs', tags: 'job alert saved search notify skills match', syn: 'naukri alert nayi job batao', account: true },
      { id: 'jobs-tracker', name: 'Application tracker', what: 'Save openings and follow each one from applied to offer, as a list or a board, with your notes, the next step and a reminder on its day. Export it as a spreadsheet.', where: 'Jobs → My tracker', to: '/jobs/tracker', icon: 'jobs', tags: 'tracker applied interview offer', syn: 'application track status', account: true },
    ],
  },
  {
    id: 'ai',
    title: 'AI and voice',
    line: 'Talk to the site in English, Hindi or Hinglish.',
    items: [
      { id: 'voice', name: 'Voice commands', what: '“Notes kholo”, “dark mode”, “run” — the site does it. Alt+M opens the mic anywhere.', where: 'The mic in the top bar', to: '', icon: 'sparkles', action: 'voice', tags: 'mic speak hindi', syn: 'mic microphone bolo speak hindi hinglish' },
      { id: 'scene', name: 'Talk to animations', what: '“Swap pe ruko”, “why did i become 4”, “what if sorted” — answers come from the real steps.', where: 'With an animation on screen, press the mic', to: '/courses/dsa', icon: 'activity' },
      { id: 'guru', name: 'Guru, the tutor', what: 'Ask a doubt aloud: hints that climb step by step, never the answer before you try.', where: 'Press the mic and ask', to: '', icon: 'bot', action: 'voice', tags: 'doubt hint', syn: 'doubt tutor hint help ask mic' },
      { id: 'guru-device', name: 'Guru on your device', what: 'Download Guru once and it answers on your own laptop: private, free, quick on a weak connection. Needs a browser that can use the graphics chip.', where: 'Settings → Voice → Guru on this device', to: '/settings', icon: 'bot', tags: 'offline private download local model' },
      { id: 'assistant', name: 'AI assistant', what: 'Ask about anything on the page you are on.', where: 'The sparkle button (⌘J)', to: '', icon: 'sparkles' },
    ],
  },
  {
    id: 'you',
    title: 'Make it yours',
    line: 'Your look, your Dock, your profile.',
    items: [
      { id: 'themes', name: 'Light and dark', what: 'One calm look in light and dark, with your own accent, text ink, faces and text size.', where: 'Appearance', to: '/theme', icon: 'palette', syn: 'theme dark mode light mode font size' },
      { id: 'dock', name: 'Your Dock', what: 'Choose what is in it, where it sits and how big it is.', where: 'Dock → … → Customize Dock', to: '/settings', icon: 'sliders', account: true },
      { id: 'profile', name: 'Profile and achievements', what: 'Your levels, badges, solved problems and a shareable card.', where: 'Profile', to: '/profile', icon: 'profile', account: true },
      {
        id: 'profile-rating',
        name: 'Contest rating graph',
        what: 'Your rating after every NexoraGuru contest, plus your Codeforces and AtCoder history once linked.',
        where: 'Profile → Overview',
        to: '/profile',
        icon: 'profile',
        tags: 'rating history graph codeforces atcoder contests heatmap subject strengths',
        added: '2026-12-18',
        account: true,
      },
      {
        id: 'profile-pins',
        name: 'Pin to your profile',
        what: 'Choose up to six solved problems, sets or videos to show first.',
        where: 'Profile → Pinned → Choose pins',
        to: '/profile',
        icon: 'profile',
        tags: 'pinned showcase',
        added: '2026-12-18',
        account: true,
      },
      { id: 'bookmarks', name: 'Saved', what: 'Everything you saved in one list: problems, GATE questions, lessons, posts and messages, with reminders.', where: 'Saved (menu, under You)', to: '/saved', icon: 'bookmarks', tags: 'bookmarks saved later remind', syn: 'bookmarks saved later', account: true },
    ],
  },
]

/** Every group, without How Software Works while that course is hidden (pages/engineering/release.ts). */
export const FEATURE_GROUPS: FeatureGroup[] = HUB_OPEN ? ALL_GROUPS : ALL_GROUPS.map((g) => ({ ...g, items: g.items.filter((f) => !f.id.startsWith('engineering')) }))
