import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter
const HERE = '// your code here'

const solutions: PackSolutions = {
  counter: swap(starter('counter'), [
    HERE,
    `if (word.equals("next")) {
                String who = line.poll();
                System.out.println(who == null ? "nobody" : who);
            } else {
                line.offer(word);
            }`,
  ]),
  brackets: swap(starter('brackets'), [
    HERE,
    `Deque<Character> wait = new ArrayDeque<>();
        for (char c : line.toCharArray()) {
            if (c == '(') wait.push(')');
            else if (c == '[') wait.push(']');
            else if (c == '{') wait.push('}');
            else if (wait.isEmpty() || wait.pop() != c) ok = false;
        }
        if (!wait.isEmpty()) ok = false;`,
  ]),
  ropes: swap(starter('ropes'), [
    HERE,
    `PriorityQueue<Integer> ropes = new PriorityQueue<>();
        for (int i = 0; i < n; i++) ropes.offer(in.nextInt());
        int total = 0;
        while (ropes.size() > 1) {
            int both = ropes.poll() + ropes.poll();
            total += both;
            ropes.offer(both);
        }
        System.out.println(total);`,
  ]),
  'k-largest': swap(starter('k-largest'), [
    HERE,
    `PriorityQueue<Integer> best = new PriorityQueue<>();
        while (in.hasNextInt()) {
            best.offer(in.nextInt());
            if (best.size() > k) best.poll();
        }
        while (!best.isEmpty()) System.out.println(best.poll());`,
  ]),
}
export default solutions
