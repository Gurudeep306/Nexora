import { codeQ } from '../../assemble'

const T = 'queues'

/** Judged coding problems for every queues lesson (scripts/learn/problems/queues.py). */
export const codeQuestions = [
  codeQ(T, 'que-c-ops', 'fifo', 'Queue operations', 'easy', 'An array with head and tail: enqueue writes at tail, dequeue reads at head, size is tail - head.'),
  codeQ(T, 'que-c-hot-potato', 'fifo', 'Pass the parcel', 'easy', 'k - 1 passes move the front k - 1 places round the circle: take (k - 1) mod size, then remove.'),
  codeQ(T, 'que-c-recent', 'fifo', 'Recent requests', 'easy', 'Times only grow: dequeue from the front while it is older than t - 3000.'),
  codeQ(T, 'que-c-first-unique', 'fifo', 'First unique letter in a stream', 'medium', 'Count letters; drop the front while it has been seen more than once.'),
  codeQ(T, 'que-c-circular', 'circular-buffer', 'A circular queue', 'medium', 'Keep head and size; the back is (head + size) mod k; full when size = k.'),
  codeQ(T, 'que-c-moving-avg', 'circular-buffer', 'Moving average', 'easy', 'A ring of k cells and a running total; round down toward minus infinity.'),
  codeQ(T, 'que-c-circular-deque', 'deque', 'A circular deque', 'medium', 'pushFront steps head back with (head - 1 + k) mod k.'),
  codeQ(T, 'que-c-from-stacks', 'queue-from-stacks', 'A queue from two stacks', 'medium', 'Push onto in; pour into out only when out is empty.'),
  codeQ(T, 'que-c-stack-from-queue', 'queue-from-stacks', 'A stack from one queue', 'medium', 'After each enqueue, rotate the size - 1 older values to the back.'),
  codeQ(T, 'que-c-reverse-k', 'queue-from-stacks', 'Reverse the first k of a queue', 'easy', 'First k through a stack and back, then rotate the other n - k behind them.'),
  codeQ(T, 'que-c-interleave', 'queue-from-stacks', 'Interleave the two halves', 'medium', 'Park the first half in a second queue, then alternate.'),
  codeQ(T, 'que-c-palindrome', 'deque', 'Palindrome with a deque', 'easy', 'Clean the line, then compare and pop both ends.'),
  codeQ(T, 'que-c-reveal', 'deque', 'Reveal the cards in order', 'medium', 'Replay the reveal on positions 0..n-1 and fill them with the sorted cards.'),
  codeQ(T, 'que-c-window-max', 'sliding-window-max', 'Sliding window maximum', 'medium', 'Indices with falling values: pop beaten ones from the back, expired ones from the front.'),
  codeQ(T, 'que-c-first-negative', 'sliding-window-max', 'First negative in every window', 'medium', 'Queue only the negative indices; drop the front when it slides out.'),
  codeQ(T, 'que-c-window-spread', 'sliding-window-max', 'Spread of every window', 'hard', 'A falling deque for the maximum and a rising one for the minimum, side by side.'),
  codeQ(T, 'que-c-shortest-sum', 'monotonic-queue', 'Shortest subarray with sum at least k', 'hard', 'Prefix sums in a rising deque: pop the front when it pairs, the back when beaten.'),
  codeQ(T, 'que-c-limit', 'monotonic-queue', 'Longest window with a small spread', 'hard', 'Two deques; move the left end while max - min is too big.'),
  codeQ(T, 'que-c-count-limit', 'monotonic-queue', 'Count windows with a small spread', 'hard', 'The same window: add hi - lo + 1 at every right end.'),
  codeQ(T, 'que-c-jump', 'monotonic-queue', 'Best score jumping at most k', 'hard', 'best[i] = a[i] + the window maximum of best over the last k cells.'),
  codeQ(T, 'que-c-tickets', 'queue-simulations', 'Time to buy tickets', 'medium', 'Count rounds: min(t[i], t[k]) up to k, min(t[i], t[k] - 1) after.'),
  codeQ(T, 'que-c-round-robin', 'queue-simulations', 'Round-robin scheduling', 'medium', 'Run the front for min(q, left); unfinished ones go to the back.'),
  codeQ(T, 'que-c-senate', 'queue-simulations', 'Two parties vote in turn', 'medium', 'Two queues of turns; the earlier one bans the other and returns as turn + n.'),
  codeQ(T, 'que-c-rotting', 'queue-simulations', 'Rotting oranges', 'medium', 'Multi-source BFS from every rotten orange; mark when enqueuing.'),
  codeQ(T, 'que-c-printer', 'queue-simulations', 'Printer queue with priorities', 'medium', 'Rotate while a higher priority waits; counts per priority make the check O(1).'),
  codeQ(T, 'que-c-binary', 'fifo', 'Binary numbers from 1 to n', 'easy', 'Take x from the front, print it, enqueue x0 and x1.'),
  codeQ(T, 'que-c-tour', 'circular-buffer', 'Petrol pumps on a circle', 'medium', 'If the totals allow it, restart after every pump where the tank goes negative.'),
  codeQ(T, 'que-c-deque-min', 'deque', 'Smallest order through a deque', 'medium', 'Front only when the new number is smaller than the current front.'),
  codeQ(T, 'que-c-zero-one', 'deque', 'Fewest walls to break', 'hard', '0-1 BFS: a free step goes to the front, a broken wall to the back.'),
  codeQ(T, 'que-c-constrained', 'monotonic-queue', 'Best sum with gaps of at most k', 'hard', 'best[i] = a[i] + max(0, window maximum of best); answer max of best.'),
]
