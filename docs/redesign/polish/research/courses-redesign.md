# Courses, restructured (lane C2, 2026-12-18)

Owner: "Restructure and redesign the entire courses part; it looks cluttered;
I want a very premium look." Before this, the page was about 10,000 px long:
9 path cards, then all 66 subjects as tall cards of uneven height, each with a
ring, a "Next:" line, links to related subjects and a Chapters toggle.

## References

| Source | What we took |
|---|---|
| brilliant.org/courses (studied live, with the owner's network permission) | One family at a time, picked by pills; each course one calm row: its picture, its name, one line, an arrow. White rows with a soft 2px edge on a warm ground |
| [NN/g, "Progressive disclosure"](https://www.nngroup.com/articles/progressive-disclosure/) | Show what a choice needs; details (chapters, next lesson, neighbours) belong on the subject's own page |
| Atlassian's navigation research (sidebar note) | A list scanned often should keep items at one height and in one place |

## The structure

- **Tabs:** Browse · Paths · Map · Tutorials · Ranks. GATE paper tracks and
  guided paths moved from the top of Browse into **Paths**.
- **Browse:** pills for every family (All, Core CS, Mathematics, AI & Data,
  Languages, Web & App, Software, Systems & Cloud, Security, Theory), each with
  its count, and the status filter at the end of the row. It opens on the first
  family; All is one click away. The choice is in the address (`?in=`).
- **Rows:** the subject's picture (`SubjectArt`), its name with a GATE badge
  when it is on a GATE paper, what it is for (`roles.ts`, or its chapters), and
  its size. A progress ring shows once you have started it.
- **One ladder** (#619): subject → chapter → lesson → questions; skills are
  not shown.
