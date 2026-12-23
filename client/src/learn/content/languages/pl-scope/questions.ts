import type { Question } from '@/learn/questions/types'

const T = 'pl-scope'

/* Where a question depends on the language, its answer or code is in in/<language>.ts. */
export const questions: Question[] = [
  /* ── Where a name can be used ── */
  { id: 'sc-blk-after', topic: T, page: 'blocks', kind: 'mcq', difficulty: 'easy', title: 'After the loop', prompt: '`square` is made inside a loop body. A line after the loop prints it. In your language, what happens?', options: ['It prints the last square', 'The program is refused before it runs', 'The program stops with an error at that line'], answer: 1, miss: ['In your language the name ended with the loop.', 'Your language does not check that before it runs.', 'Your compiler finds it earlier than that.'], explain: 'square ended with the loop body. After it, the name does not exist, and the compiler says so.' },
  { id: 'sc-blk-python', topic: T, page: 'blocks', kind: 'numeric', difficulty: 'easy', title: 'Starting from zero', prompt: 'The first line in a loop body sets `row` to 0. The loop runs 4 times. How many times is row set to 0?', answer: 4, explain: 'Once in every round. That is what you want for the sum of one row, and wrong for a grand total.' },
  { id: 'sc-blk-var', topic: T, page: 'blocks', kind: 'mcq', difficulty: 'easy', title: 'Where to make it', prompt: 'A loop adds up numbers in `total`, and a line after the loop prints it. Where should total be made?', options: ['Before the loop', 'As the first line of the loop body', 'After the loop'], answer: 0, miss: ['', 'Then it starts at 0 again in every round.', 'Then the loop has nothing to add to.'], explain: 'It has to be there before the first round and still be there after the last one.' },
  {
    id: 'sc-blk-error',
    topic: T,
    page: 'blocks',
    kind: 'mcq',
    difficulty: 'medium',
    title: 'The if that was skipped',
    prompt: '`bonus` is made inside an `if`. This time the `if` is skipped. The line after it prints bonus. In your language, what happens?',
    options: ['The program is refused before it runs', 'The program stops with an error at that line', 'It prints 0'],
    answer: 0,
    miss: ['Your language only finds out when the line runs.', 'Your compiler finds it earlier than that.', 'Nobody ever made a bonus, so it has no value, not even 0.'],
    explain: 'bonus belongs to the room of the if, whether it runs or not. The compiler sees that in the text.',
  },

  /* ── Shared by the whole program ── */
  { id: 'sc-glob-shared', topic: T, page: 'globals', kind: 'numeric', difficulty: 'easy', title: 'One box for all', prompt: 'A shared `n` starts at 0. The function `up` adds 2 to it. up is called three times. What is n?', answer: 6, explain: 'There is only one n, and every call changes it: 2, 4, 6.' },
  { id: 'sc-glob-python', topic: T, page: 'globals', kind: 'mcq', difficulty: 'medium', title: 'Changing it from inside', prompt: 'A function should add 1 to a shared count. In your language, what does it need?', options: ['Nothing special: it just changes the name', 'A line that says the name is the global one', 'A type made for sharing, such as an atomic'], answer: 0, miss: ['In your language the plain line is not enough.', 'Your language has no such line.', 'Your language does not ask for that.'], explain: 'The function has no count of its own, so the name means the shared one.' },
  { id: 'sc-glob-read', topic: T, page: 'globals', kind: 'numeric', difficulty: 'medium', title: 'Parameter or global?', prompt: 'A shared `limit` is 3. The function `double(limit)` hands back limit × 2. What is `double(5)`?', answer: 10, explain: 'Inside double, limit is its own parameter: 5. The shared limit is not used.' },
  { id: 'sc-glob-go', topic: T, page: 'globals', kind: 'mcq', difficulty: 'easy', title: 'Why so few?', prompt: 'Why do careful programs have few shared variables that change?', options: ['When one is wrong, any function may be the cause', 'They use too much memory', 'They cannot be printed', 'Only one is allowed'], answer: 0, miss: ['', 'They take as much room as any other variable.', 'They can be printed like any other.', 'There may be as many as you like. That is the trouble.'], explain: 'A local can only be changed by its own function. A shared one can be changed by all of them.' },

  /* ── Two variables, one name ── */
  { id: 'sc-sh-out', topic: T, page: 'shadowing', kind: 'numeric', difficulty: 'easy', title: 'Which x?', prompt: 'What does this print?', answer: 1, explain: 'The inner x goes from 2 to 12 and is gone. The x that is printed is the outer one.' },
  { id: 'sc-sh-java', topic: T, page: 'shadowing', kind: 'mcq', difficulty: 'medium', title: 'The same name again', prompt: 'A function has a local `x`. Inside an `if`, x is written again just as it was when it was made. In your language, what happens?', options: ['A second x is made, which hides the first', 'The program is refused: x already exists', 'No new x: the first one changes'], answer: 0, miss: ['In your language that does not make a second x.', 'Your language allows it in an inner room.', 'It is written as a new one, so a new one is made.'], explain: 'The if is a room of its own, so it may have an x of its own.' },
  { id: 'sc-sh-go', topic: T, page: 'shadowing', kind: 'numeric', difficulty: 'medium', title: 'The lost score', prompt: 'The outer `best` is 0. An inner room makes its own best and sets it to 9. What is the outer best afterwards?', answer: 0, explain: 'The 9 went into the inner box, which is gone. The outer box was never touched.' },
  { id: 'sc-sh-rust', topic: T, page: 'shadowing', kind: 'mcq', difficulty: 'easy', title: 'The repair', prompt: 'You wanted the outer best to change. Which line does it inside the inner room?', options: ['`best = 9`', '`int best = 9`', '`let best = 9`'], answer: 0, miss: ['', 'That makes a new best, which hides the outer one.', 'That makes a new best, which hides the outer one.'], explain: 'This changes the variable that is already there.' },

  /* ── How long a value lives ── */
  { id: 'sc-life-static', topic: T, page: 'lifetime', kind: 'numeric', difficulty: 'medium', title: 'The third call', prompt: 'A number `n` is kept between calls and starts at 10. Each call of `next` hands back n, then adds 1 to it. What does the third call hand back?', answer: 12, explain: 'The calls hand back 10, 11 and 12. After them n is 13.' },
  { id: 'sc-life-vs', topic: T, page: 'lifetime', kind: 'match', difficulty: 'easy', title: 'Scope or lifetime?', prompt: 'Match each question to its word.', left: ['Where in the text can I use this name?', 'When does this value exist?', 'What is made new in every call?', 'What is shared by every call?'], right: ['scope', 'lifetime', 'a local', 'a global'], explain: 'Scope is about places in the text, lifetime about time while the program runs.' },
  {
    id: 'sc-life-gc',
    topic: T,
    page: 'lifetime',
    kind: 'mcq',
    difficulty: 'medium',
    title: 'Who clears up?',
    prompt: 'A long list is no longer needed. Who gives its memory back in your language?',
    options: ['The language itself, some time while the program runs', 'A line that you write', 'The end of the room that owns it'],
    answer: 0,
    miss: ['Nothing in your language looks for unused data.', 'In your language you do not have to say it.', 'In your language no room owns the list. It stays while anybody can still use it.'],
    explain: 'Your language finds out what nobody can reach any more, and frees it. You write nothing.',
  },
  { id: 'sc-life-dangle', topic: T, page: 'lifetime', kind: 'mcq', difficulty: 'medium', title: 'After the return', prompt: 'A function works out a number in a local variable and returns it. What happens to the local?', options: ['It is gone with the frame; the caller has a copy of the number', 'It waits for the next call', 'It becomes a global', 'The caller can still use its name'], answer: 0, miss: ['', 'Its frame is gone. The next call gets a new one.', 'A local never moves out of its function.', 'The name belongs to the function. Outside, nobody knows it.'], explain: 'The value is handed over before the frame goes. The name and its box are not.' },

  /* ── Finding a name ── */
  { id: 'sc-look-order', topic: T, page: 'lookup', kind: 'order', difficulty: 'easy', title: 'The way out', prompt: 'A line inside a block uses a name. Put the places in the order they are searched.', items: ['The block itself', 'The function around it', 'The file'], explain: 'From the inside out. The first room that has the name wins.' },
  { id: 'sc-look-builtin', topic: T, page: 'lookup', kind: 'numeric', difficulty: 'easy', title: 'Two rooms have it', prompt: 'The outer room has size = 3 and the room inside it has its own size = 8. A line in the inner room prints size. What is printed?', answer: 8, explain: 'The search starts in the inner room and stops there.' },
  { id: 'sc-look-start', topic: T, page: 'lookup', kind: 'mcq', difficulty: 'hard', title: 'One line too early', prompt: 'An outer `n` is 1. An inner room first prints n, and one line later makes its own n = 2. In your language, what does the first line do?', options: ['It prints 1, the outer n', 'It is an error: the inner n has no value yet', 'It prints 2'], answer: 0, miss: ['In your language the inner n owns the whole room, also above its line.', 'In your language the outer n is still there to be found.', 'The 2 comes one line later.'], explain: 'The inner n begins at the line that makes it. Above that line, n is still the outer one.' },
  { id: 'sc-look-lexical', topic: T, page: 'lookup', kind: 'numeric', difficulty: 'medium', title: 'What does g hand back?', prompt: 'What does this print?', answer: 1, explain: 'f was written where x is 1, so that is the x it sees. The x inside g belongs to g alone.' },
]
