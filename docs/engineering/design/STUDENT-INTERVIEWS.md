# Student interviews (P28 step 1) — waiting for the owner

**Status: waiting for the owner.** Nothing here has been asked yet; there
are no findings. When the interviews are done, the findings go into
`../IDEAS.md` and, if they point elsewhere, the plan files change first
(`PREMORTEM.md` F3).

## Who

At least 15 people, in three groups of at least five:

- final-year students preparing for placements;
- first- and second-year students;
- people in their first two years of a job.

Mix colleges and cities where possible. Classmates and friends are fine
(free). Nobody is paid, and no names are written down.

## How

- 15–20 minutes each, in person or on a call, in the language they prefer.
- Ask about what they did, not what they would do. Don't show Nexora
  Engineering until the last question.
- Write notes by hand or in a shared sheet: group, the answer in their words,
  and anything they showed you. No recordings unless they agree.
- Ask permission first: "I'm planning a course and want to learn how you
  study. Nothing you say is linked to your name. Is that OK?"

## The questions

**Their last interview or project**

1. Tell me about the last technical interview (or project review) you had.
   Which question went worst? What did you say?
2. When you got stuck there, what exactly was missing: the idea, the words
   to explain it, or the confidence?
3. Which topics do interviewers ask you most that your classes didn't cover?
   (Listen for HTTP, databases, system design, debugging, deployment.)

**How they learn it now**

4. The last time you learnt how something on the web works (a login, a
   payment, caching), where did you learn it? Walk me through it.
5. What did you do when a video or article didn't make sense?
6. How much of your study is on your phone? On mobile data? Where are you
   when you study?

**Doing it for real**

7. Have you ever deployed something people used? What broke first?
8. Have you debugged something you didn't write? How did you start?
9. How do you use AI tools when you code? When did one mislead you?

**Showing the prototype (last, five minutes)**

10. Look at this lesson question: "Why does refreshing a payment page warn
    you?" Can you answer it now? Would you want to find out?
11. (Show the hub on a phone.) What do you think this page is for? What
    would you press first?
12. Is there anything you'd need before you'd use this every day?

## What we write down for each person

| Field | Example |
|---|---|
| Group | final year / junior year / working |
| Worst interview topic | "CORS, I only knew the error" |
| What was missing | idea / words / confidence |
| Where they learn now | YouTube, notes from seniors, docs |
| Phone share and data | "mostly phone, on 4G" |
| Real-world experience | deployed / never |
| First press on the hub | "Follow your request" |
| Quote worth keeping | in their words |

## After

- Count the patterns: the topics that come up three or more times, where
  study happens, phone share.
- Write each finding into `../IDEAS.md` as a scored idea or as evidence for
  an existing one.
- If a finding contradicts the plan (for example, almost nobody studies on a
  laptop, or a module nobody needs), propose the plan change in its own pull
  request before building more.
