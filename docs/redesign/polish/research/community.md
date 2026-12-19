# Research: community and messages (lane P-B, pull request 6)

The pages: `/social` (Feed, Inbox, Messages, Friends, Rooms, Leaderboard;
`pages/social/SocialPageInk.tsx` and `components/social/`), one post
`/social/post/:id`, a hashtag `/social/tag/:tag`, the quick chat and message
alerts. The owner's ask: no one-line grey pages, illustrated empty states with
a clear first step, a social app that feels alive, every action real.

## Where it stands (measured before this change, with real posts, follows and a chat)

| Section | What is there | What is missing |
|---|---|---|
| Feed | Following, Explore, Saved; the composer; posts with reply, like, repost, save, share; "Topics this week" | Fine; kept |
| Messages | The chat list with search, filters (All, Unread, Groups, Requests); a chat with replies, files, code, search | With no chat open, the right pane said only "Select a chat" |
| Friends | Friends, Requests, Sent | Empty: one grey line, no way to find anyone but the header button |
| Rooms | Open rooms to solve one problem together | Empty: one grey line |
| Leaderboard | Solved, Lessons done, Active days; this week or all time; everyone or friends | Empty: one grey line |
| Section tabs | Feed · Inbox 4 · Messages 1 … | axe `label-content-name-mismatch` on every Community page once there is anything unread (an aria-label "Inbox, 4 unread" hid the visible "Inbox4") |

## Products studied (11)

| Product | What it does well | What we take |
|---|---|---|
| X (Twitter) | "Who to follow" cards with the reason | People you may know, with the reason under each name |
| LinkedIn "My network" | Suggestions as a grid of cards: photo, name, why, Connect | The card grid on Friends and Leaderboard |
| Instagram | Empty profile and inbox screens with a drawing and one first step | Illustrated empty states |
| Discord | An empty DM pane invites you to start a chat | The chat pane: a drawing, a line, "New message" when you have no chats |
| Slack | Channel browser and "nothing here yet" panels with one action | One action per empty panel |
| WhatsApp Web | The empty right pane explains what chats can do | The chat pane says what you can share |
| Duolingo leaderboards | The board explains how to climb and invites friends | The empty board: what counts, "Solve a problem", "Find people" |
| Strava clubs | Suggested athletes to follow on an empty club | Suggestions under the empty board |
| LeetCode Discuss | Posts with tags and counts | Kept (the Feed already has tags) |
| Codeforces blogs and friends | Friends' activity and ratings | — (friends' results show on their profiles) |
| GitHub notifications | Count badges read as "4 unread" | The tab names read "Inbox 4 unread": the visible text plus a hidden word |

## Open source used (licences checked)

| Source | Licence | Used for |
|---|---|---|
| `components/page/Illustrated.tsx` (lane P-B, pull request 3) | ours | Empty Friends, Rooms, Leaderboard and the chat pane |
| The kit's `PersonAvatar`, `Button` (`components/sc`, shadcn/ui on Base UI) | MIT | Suggestion cards |
| [shadcn/ui](https://ui.shadcn.com) cards | MIT | Card shape |
| [W3C WAI, "Label in Name"](https://www.w3.org/WAI/WCAG21/Understanding/label-in-name.html) | W3C | The rule behind the tab fix |

## What we build

1. **People you may know** (`components/social/people/SuggestedPeople.tsx`):
   cards with photo, name, the reason and Follow, from
   `GET /api/social/suggestions`; hidden when there is no one to suggest.
2. **Friends empty:** an illustration, what friends get you, Find people, then
   the suggestions.
3. **Rooms empty:** an illustration, what a room is, New room.
4. **Leaderboard empty:** an illustration, what counts, Solve a problem and
   Find people, then "People to compete with".
5. **No chat open:** an illustration and what chats can do; "New message"
   only while there are no chats (the list has its own button).
6. **Tabs with counts** read "Inbox 4 unread": no aria-label hiding the
   visible text.
7. **Old look deleted:** the old Community page, its Feed, Friends and
   Leaderboard tabs, and the old post and hashtag pages.

## Round 2 (2026-12-19): premium redesign, sideways scroll, a way back

The owner's ask: "the community part is not very well designed … the messages box is
scrolling rightwards … redesign it so it looks very premium … add more features …
whenever I click something the back is not happening."

### What was wrong (found in a browser, computer and phone)

| Problem | Cause |
|---|---|
| The message list scrolled sideways | each message's hover actions (react, reply, more) opened past the right edge of your own bubbles, outside the list |
| `values_with_a_long_name` turned into italics | both text renderers treated `_x_` as italics even inside a word |
| No way back from a post or a hashtag page on a computer | those pages had no back control; only the browser's Back worked |
| Two back arrows in an open chat on a phone | the phone top bar's and the chat's own |
| "Chats" on a phone, "Messages" on a computer | two names for one section |
| Plain feed | flat rows separated by lines, a bare composer line, outlined poll options, a sparse rail |

### Sources

- Accepted answers and "solved" marks in learning communities (the next pull request):
  [Treehouse](https://teamtreehouse.com/community/forum-20) (best answer, points),
  [Moodle Overflow](https://docs.moodle.org/en/Moodleoverflow) (helpful marks, instructor solution),
  [Coursera](https://blog.coursera.org/new-feature-helping-great-answers-stand-discussion-forums),
  [Board community](https://community.board.com/discussion/17018/improve-the-community-experience-with-accepted-answers)
  (an answered badge on the list).
- Post card layout: shadcn-labs' X Post Card (MIT,
  [21st.dev](https://21st.dev/@shadcn-labs/components/x-post)): avatar, name and handle on
  one line, body, then a quiet action row; adapted to the premium layer's card (`pm-card` values).

### Built here

- Posts, the composer and the rail are cards (surface-1, radius, solid shadow, a slight lift
  on hover); poll options are filled bars, the leading answer tinted in Community violet.
- The rail: search, **Live rooms now** (one tap to join, or start one), Topics this week,
  People to follow (now on both Following and Explore).
- "← Back to Community" on post and hashtag pages (hidden on phones, where the top bar has it).
- The sideways scroll, the italics, the double arrow and the section name fixed.

### Doubts (built in the next pull request)

Ask a post as a doubt (the question mark in the composer); replies come as usual; the asker
marks the reply that solved it ("Mark as answer"), which moves first with an Answer mark and
tells its writer; the post shows Doubt, then Solved; Feed → Doubts lists them, Open (not solved)
or All. Server: `social_posts.doubt` and `solved_comment_id`, `POST /api/social/posts/:id/solved`
(the asker only; the reply must be on that doubt), `GET /api/social/doubts?open=1`; tested in
`tests/social-doubts.test.js`.
