# Nexora Engineering — how people learn, and what that requires of us

The lesson design is not taste. Each rule below comes from research on how
people learn, and each turns into something a lesson must do. When a lesson
idea conflicts with this file, this file wins.

## 1. Watching is not enough: the learner must act

**Evidence.** A meta-study of controlled experiments on algorithm
visualisations (Hundhausen, Douglas and Stasko, *Journal of Visual Languages
and Computing* 13(3), 2002) found that **how learners engage with a
visualisation matters more than what it shows**. The ITiCSE 2002 working
group on visualisation (Naps et al.) turned this into an engagement taxonomy:
*no viewing*, *viewing*, *responding*, *changing*, *constructing* and
*presenting*, and recommended that visualisations go beyond viewing.

**What it requires:**

| Level | In our lessons | Required |
|---|---|---|
| Viewing | Watching a view play | Never on its own |
| Responding | Predictions, checks, "which line caused this?" | Every lesson, at least 2 predictions |
| Changing | What-if knobs, editing the lesson's code, Break it | Every lesson |
| Constructing | Writing your own handler, query or design and watching it run (X-ray your own code, the chaos lab, the workbench); playing a part of the system (`FEATURES.md` B15) | Every module, at least once |
| Presenting | Interview drill (Explain-back), Teach it back | Every lesson |

A view never plays more than one step without the learner choosing to go on
(no autoplay of the lesson's story), except a short demonstration the learner
started, which they can pause.

## 2. Predicting, with feedback, before being told

**Evidence.** Retrieval practice (recalling or committing to an answer)
strengthens learning, **but only with feedback**: retrieval without feedback,
when the learner can't produce the answer, helps little or can hurt (reviewed
in Nature Reviews Psychology, 2022, and in the retrieval-practice literature
it cites).

**What it requires:** every prediction is followed at once by the truth (the
view runs) and by the reason for the option the learner chose, right or
wrong. Never a prediction whose answer is withheld.

## 3. Spacing beats cramming

**Evidence.** Spaced practice reliably beats massed practice across many
studies (one meta-analysis reviewed in the PMC article on spacing reports
Hedges' g ≈ 0.74), with weaker but positive evidence in introductory
STEM courses (International Journal of STEM Education, 2024).

**What it requires:** the misconception map's review (`FEATURES.md`, B5)
brings back wrong ideas as **new scenarios** on a spaced schedule (the same
scheduler as GATE review), not the same question again.

## 4. Worked examples first for beginners, then fade them

**Evidence.** For novices, studying worked examples beats solving problems
straight away (van Gog and Sweller, 2015; the cognitive load literature). As
expertise grows, the same help becomes redundant and can hurt: the *expertise
reversal effect* (Kalyuga and others).

**What it requires:**

- The lesson's main path is a worked example: the view runs, the text
  explains each step.
- Help fades across a module: early lessons walk every step; later lessons
  ask the learner to do more steps themselves before showing them.
- **"I already know this":** each module opens with a short placement check.
  A learner who passes it gets each lesson in its expert form: the worked
  steps folded, the predictions, Break it, AI check and drill kept. Nobody is
  forced to sit through what they know, and nobody skips the proof that they
  know it.

## 5. Keep the mind free for the idea (multimedia principles)

**Evidence.** Mayer's research on multimedia learning (*Multimedia
Learning*, 3rd ed., 2020) gives principles with consistent evidence. The ones
that apply here:

| Principle | What it requires |
|---|---|
| **Segmenting**: learner-paced pieces beat a continuous stream | Steps advance only when the learner moves on |
| **Signalling**: cues that show what matters | The current event, line and file are lit; nothing else moves |
| **Spatial contiguity**: words next to what they describe | Labels sit inside the view; a line's explanation opens beside the line |
| **Coherence**: leave out what doesn't serve the idea | No decoration; "In depth" is folded, not deleted |
| **Pre-training**: names and parts before the process | Each lesson's first view introduces its parts (browser, server, store) before anything runs |
| **Redundancy**: don't read out the text that's already on screen | Voice (when on) explains; it doesn't repeat the visible text word for word |

## 6. Wrong ideas must be named to be fixed

**Evidence.** Learners hold stable misconceptions that survive being told
the right answer; confronting the specific wrong idea, with evidence, works
better (conceptual change research; widely applied in physics and computing
education).

**What it requires:** every lesson's "Mistakes" section names each
misconception in the learner's own likely words, shows the evidence against
it in the view, and every wrong prediction option is tied to the
misconception it reveals (`LESSON-SPEC.md`, checker rule 10).

## 7. How we check that lessons teach (not only that they work)

- **Before and after:** the module placement check (§4) doubles as a
  pre-test; the module check (the module procedure in `phases/README.md`) is
  the post-test. Aggregate gains per
  lesson appear on the staff page (`FEATURES.md`, A5).
- **Prediction accuracy over time:** if most learners still get a prediction
  wrong *after* the explanation, the explanation is rewritten.
- **The drill:** Explain-back scores show which points of a topic learners
  can't yet say in their own words.

## Sources

- C. D. Hundhausen, S. A. Douglas, J. T. Stasko, "A Meta-Study of Algorithm
  Visualization Effectiveness", *Journal of Visual Languages and Computing*
  13(3), 2002, pp. 259–290.
- T. L. Naps et al., "Exploring the Role of Visualization and Engagement in
  Computer Science Education", ITiCSE Working Group Report, 2002
  (https://dl.acm.org/doi/10.1145/782941.782998).
- Spacing and retrieval reviews: https://pmc.ncbi.nlm.nih.gov/articles/PMC10950551,
  https://www.nature.com/articles/s44159-022-00089-1.pdf,
  https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-024-00468-5
- Worked examples and element interactivity: https://link.springer.com/article/10.1007/s10648-015-9310-x
- R. E. Mayer, *Multimedia Learning*, 3rd edition, Cambridge University
  Press, 2020.
