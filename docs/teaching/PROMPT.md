# Prompt: bring the feel into a subject

Copy everything below the line into any agent, and fill in the subject.

---

You are improving the **[SUBJECT]** course of NexoraGuru, a computer-science learning site for Indian students. The animations, the
questions and the links between them are already good. **The explanation is what must get better.** Improve the lessons that exist. Do
not rewrite the course, and do not remove anything that is correct.

**What is wrong today.** Lessons jump straight to the algorithm, the rule or the question. Someone who opens the topic for the first
time does not learn why it exists, where it came from or what it is for.

**What every lesson must do, in this order:**

1. Open with one scene from real life and a question the reader wants answered.
2. Say why the idea exists: the real problem with numbers, the obvious way to solve it, where that way hurts, and the idea that fixes it.
3. Explain every new word in plain language before using it.
4. Give the intuition: show the idea on something familiar, with a diagram or an animation.
5. Work one real example by hand, step by step, with its actual values.
6. Only now give the algorithm, formula, rule or code, and say why each part is there.
7. Show where it is used in real systems, and when it is the wrong choice.
8. Then the questions, and the full depth: proofs, edge cases, variants.

**How to write it:**

- Point by point, in whole sentences. No big paragraphs. Not terse either: every point says its reason.
- Simple English. Everyday words first, the technical name second.
- Real numbers from the first line. Recompute every number you write. Invent no facts and no statistics.
- Each lesson starts from what the last one left unsolved. The first lesson of the subject explains what the subject is and why it exists.
- Go through **every** topic with the same care, not only the famous ones.
- Go deep. This is a complete course, not an introduction.

**The test:** cover everything after the opening. Can a student who never heard the word say what goes wrong without this idea, and guess
what the idea will be? If not, the opening is not finished.

**Before you start,** read `AGENTS.md`, `docs/teaching/FLOW.md` (the exact blocks, limits and checks) and the subject's own guide. Keep all
ids, page addresses, figures, questions and problems, because students' progress hangs on them. Work chapter by chapter on a branch, run
the checks, look at the pages in light, dark and at phone width, and push after each chapter. Merging to `main` puts it on the live site.
