# The Git model

Git's object model and its everyday commands in TypeScript, with real SHA-1
ids (`docs/engineering/ENGINES.md` §7). Built in phase P22; Module 9
(P23) teaches with it. A commit made here with the same files, people, times
and message has the id real Git gives it, and merges and rebases leave the
same files, conflict markers included.

## How it works

```
write / rm ─► the working tree ─► add ─► the index ─► commit ─► objects (blob, tree, commit) by id
                                                         │
                                          refs/heads/<branch> ◄─ HEAD (a branch, or a commit when detached)
merge / rebase ─► merge base(s) ─► mergeTrees: file by file ─► merge3: line by line ─► clean, or conflict markers
```

| File | What it does |
|---|---|
| `core/sha1.ts` | SHA-1 (FIPS 180-4) and a UTF-8 encoder, in plain TypeScript: no `crypto`, no packages |
| `core/objects.ts` | how Git writes a blob, a tree and a commit (`encode`), and their ids (`objectId`); tree entries sorted as Git sorts them (a folder compares as `name/`) |
| `core/merge.ts` | a line diff (longest common subsequence) and the three-way merge of one file, as Git's xdiff merge does it |
| `core/repo.ts` | `repository()`: objects, refs, HEAD, the index and the working tree; add, status, commit, branch, checkout, merge, rebase |
| `core/engine.ts` | `gitEngine()`, the Engine (C2), and `GitModel.create()` for lessons |

### Objects

- A blob is `blob <length>\0<content>`, a tree is a list of
  `<mode> <name>\0<20-byte id>` entries, a commit is the `tree`, `parent`,
  `author` and `committer` lines, a blank line and the message (ending in a
  newline). The id is the SHA-1 of those bytes.
- Modes are `100644` (a file), `100755` (runnable), `120000` (a link) and
  `40000` (a folder).

### Commands

| Command | What the model does |
|---|---|
| `write`, `remove` | change the working tree |
| `add(paths)` | puts the working tree's version into the index; `.` means everything, deletions included |
| `commit` | builds the tree from the index, writes the commit and moves the branch (or a detached HEAD). Refused with nothing to commit, or with unresolved paths |
| `branch(name)` | a new ref at HEAD |
| `checkout(target, create)` | a branch, or a commit id (detached HEAD). Untracked files stay |
| `merge(name)` | up to date, a fast-forward, or a three-way merge. A clean merge commits with Git's default message (`Merge branch 'x'`, plus ` into <branch>` unless on main or master). On conflicts it stops with Git's markers and its prepared message (`mergeMessage()`, with the `# Conflicts:` list); resolve, `add`, `commit` |
| `mergeAbort` | back to the branch as it was |
| `rebase(upstream)` | replays the branch's own commits (not merges), oldest first, on the upstream: authors kept, the committer and time new; a commit whose change is already there is dropped. Stops on a conflict; `rebaseContinue`, `rebaseAbort` |
| `status`, `log`, `mergeBases`, `resolve` | what is staged and unstaged; history; the best common ancestors; a branch, `HEAD` or an id (four characters or more) to a commit |

When there are several merge bases (criss-cross history), they are merged
into one virtual base first, as Git's `ort` strategy does.

### One file's merge (`merge3`)

1. Each side is diffed against the base.
2. A region only one side changed takes that side. The same change on both
   is taken once. Different changes, or changes that touch, conflict.
3. Inside a conflict, lines both sides share are taken out ("zealous").
4. Two conflicts with at most three unchanged lines between them become one
   (`xdl_simplify_non_conflicts`).
5. Conflicts are written as `<<<<<<< HEAD`, `=======`, `>>>>>>> <branch>`
   (in a rebase, `>>>>>>> <short id> (<subject>)`).

### The engine

The RunRecord's actions are commands:

```js
{ type: 'write', path, content } | { type: 'rm', path } | { type: 'add', paths }
{ type: 'commit', message } | { type: 'branch', name } | { type: 'checkout', target, create? }
{ type: 'merge', branch } | { type: 'merge-abort' }
{ type: 'rebase', onto } | { type: 'rebase-continue' } | { type: 'rebase-abort' }
```

Inputs `{ files }` are the working tree before the first action. Knobs:
`startTime` (seconds; default 2026-01-01, the engines' shared clock),
`authorName`, `authorEmail` (default "Learner <learner@example.com>"). Each
commit, merge or rebase takes the next minute, so the same record always
gives the same ids. Events: `git.object`, `git.ref`, `git.head`, `git.write`,
`git.remove`, `git.add`, `git.commit`, `git.checkout`, `git.merge`,
`git.conflict`, `git.rebase`, `git.abort`, and `git.error` for a command Git
would refuse (its `code`: `nothing-to-commit`, `uncommitted-changes`,
`unmerged-paths`, `operation-in-progress`, `unknown-revision`, …). The run
goes on after an error.

## Where it is simpler than Git

- **The line diff is a longest common subsequence.** Git's `ort` merge uses
  the histogram diff. On text whose lines are all different the two agree
  (tested on 60 seeded random edits, and 200 more while building); with
  repeated identical lines (many `}` or blank lines) Git may line the change
  up differently, so a conflict can be cut at another place. Lessons should
  use examples with distinct lines where the exact markers matter.
- **No rename detection.** A renamed file is a deletion and an addition.
- **Checkout refuses whenever tracked files have uncommitted changes.** Git
  refuses only when a change would be overwritten.
- **No remotes, tags, stash, reset, cherry-pick, packfiles or reflog.**
  Objects are kept whole in memory.
- **The index keeps one entry per path.** Unmerged paths are listed with
  their three versions (base, ours, theirs) but not as numbered stages.
- **Merge and rebase need a clean tree** (Git allows unrelated changes).
- **Files are text.** Binary files and file modes other than the four above
  are not modelled; a merge of two different modes keeps ours.
- **Merge options** (`--no-ff`, `--squash`, strategies, conflict styles) and
  interactive rebase are not modelled.

## How to debug

- `repo.objects()` lists every object; `repo.object(id)` shows one; `encode`
  in `objects.ts` gives the exact bytes Git would hash.
- To compare with real Git, use `tests/helpers/git-twin.js`: `twin(steps)`
  runs the same steps in a temporary repository (no user configuration,
  fixed people and times) and in the model, and returns both heads and
  files. `realGit()` alone gives you the real repository's folder to inspect.
- A different commit id with the same files usually means the message (Git
  ends it with a newline), the time or the zone differs; a different tree id
  means the entry order or a mode differs.

## How to extend it

- A new command goes in `repo.ts` with a `GitError` code for each refusal,
  then as an action in `engine.ts`, its event in `engines/kinds.ts` and its
  line in `i18n/en.json` (then `node scripts/engineering/i18n-pseudo.mjs`).
- Every new behaviour gets a test in `tests/engineering-git.test.js` that runs
  the same steps in real Git and compares ids and files.
- To match Git on repeated lines, replace `lcs` in `merge.ts` with the
  histogram diff (`xdiff/xhistogram.c`); the rest of `merge3` stays.
