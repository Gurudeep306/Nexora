# Community: research note (2026-12-19)

The owner's ask: "the community part is not very well designed … the messages box is
scrolling rightwards … redesign it so it looks very premium … add more features …
whenever I click something the back is not happening."

## What was wrong (found in a browser, computer and phone)

| Problem | Cause |
|---|---|
| The message list scrolled sideways | each message's hover actions (react, reply, more) opened past the right edge of your own bubbles, outside the list |
| `values_with_a_long_name` turned into italics | both text renderers treated `_x_` as italics even inside a word |
| No way back from a post or a hashtag page on a computer | those pages had no back control; only the browser's Back worked |
| Two back arrows in an open chat on a phone | the phone top bar's and the chat's own |
| "Chats" on a phone, "Messages" on a computer | two names for one section |
| Plain feed | flat rows separated by lines, a bare composer line, outlined poll options, a sparse rail |

## Sources

- Accepted answers and "solved" marks in learning communities (the next pull request):
  [Treehouse](https://teamtreehouse.com/community/forum-20) (best answer, points),
  [Moodle Overflow](https://docs.moodle.org/en/Moodleoverflow) (helpful marks, instructor solution),
  [Coursera](https://blog.coursera.org/new-feature-helping-great-answers-stand-discussion-forums),
  [Board community](https://community.board.com/discussion/17018/improve-the-community-experience-with-accepted-answers)
  (an answered badge on the list).
- Post card layout: shadcn-labs' X Post Card (MIT,
  [21st.dev](https://21st.dev/@shadcn-labs/components/x-post)): avatar, name and handle on
  one line, body, then a quiet action row; adapted to the premium layer's card (`pm-card` values).

## Built here

- Posts, the composer and the rail are cards (surface-1, radius, solid shadow, a slight lift
  on hover); poll options are filled bars, the leading answer tinted in Community violet.
- The rail: search, **Live rooms now** (one tap to join, or start one), Topics this week,
  People to follow (now on both Following and Explore).
- "← Back to Community" on post and hashtag pages (hidden on phones, where the top bar has it).
- The sideways scroll, the italics, the double arrow and the section name fixed.

## Next

Doubts: ask a question as a doubt, the asker marks the reply that solved it, a Solved badge
on the post and an "Open doubts" filter.
