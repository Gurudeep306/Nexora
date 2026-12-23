# Checkpoints of the languages course: research and decisions

Page: `/learn/languages/checkpoint/<stage>`. Plan: `docs/languages/PLAN.md` §10; part 23 of `docs/languages/PARTS.md`.

## What others do

| Source | What it says or does | What we took |
|---|---|---|
| **Interleaved practice**, seventh-grade maths, randomised ([What Works Clearinghouse](https://ies.ed.gov/ncee/WWC/Study/80702)) | Mixed problem types against one type at a time: 72% against 38% on a test two weeks later | Ten questions, neighbours never from the same stop, and nothing says which idea a question needs |
| **Khan Academy**, mastery ([help page](https://support.khanacademy.org/hc/tr/articles/5548760867853)) | The top level needs right answers in a mixed test, not only in the skill's own exercise | "Known" comes from Prove it alone |
| **LingoDeer**, Test Out ([help page](https://support.lingodeer.com/en/support/solutions/articles/61000282603-skipping-lessons-with-test-out-)) | Pass a test to skip ahead; it can be tried again | Someone who knows a stage goes straight to Prove it. Nothing is locked or hidden |
| **Hyperskill** ([how we teach](https://hi.hyperskill.org/how-we-teach)) | A project in stages, each leaving a program that works | One program in four judged steps. Each step opens with your own program of the step before |

## Published code used

The line of steps is Origin UI's vertical stepper (`comp-529`, [coss.com](https://github.com/cosscom/ui), MIT), as the course home
already has it. The editor, results and tappable lines are the lesson blocks (`learn/ui/pl`); answer fields and options are the
site's question kit.

## Decisions

- **The picture is the finished program's run.** Each printed piece carries its step's number and lights up when that step passes.
- **All of Prove it is handed in at once.** Marks after each question would tell the reader which ideas to use next.
- **A program can be tried on its example before handing in.** A typing mistake should not cost a try. The other tests stay unseen.
- **Two forms of each question.** After a miss, the same ideas come back with other values, so remembering an answer does not pass.
- **8 of 10, and both programs.** Two slips are allowed; not being able to write a program is not.
- **Known on the first try only.** The stops count as done on the home and Continue goes past them. They stay in the list, open to read.
- **Your place is kept.** Answers and programs stay on the device until they are handed in.
- On a phone, long code lines go on below: to say what a program prints, all of it has to be in view.
