import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  'clock-on': {
    untouched: swap(s['clock-on'], ['        clock[1] += passed;\n        if (clock[1] >= 60) {\n            clock[1] -= 60;\n            clock[0] = (clock[0] + 1) % 24;', '        int h = clock[0], m = clock[1] + passed;\n        if (m >= 60) {\n            m -= 60;\n            h = (h + 1) % 24;']),
    seventy: swap(s['clock-on'], ['        clock[1] += passed;\n        if (clock[1] >= 60) {\n            clock[1] -= 60;\n            clock[0] = (clock[0] + 1) % 24;\n        }', '        clock[1] += passed;']),
    sixty: swap(s['clock-on'], ['        if (clock[1] >= 60) {', '        if (clock[1] > 60) {']),
  },
  'back-of-queue': {
    lost: swap(s['back-of-queue'], ['        int first = queue.get(0);\n        for (int i = 1; i < queue.size(); i++) {\n            queue.set(i - 1, queue.get(i));\n        }\n        int last = queue.size() - 1;\n        queue.set(last, first);', '        for (int i = 1; i < queue.size(); i++) {\n            queue.set(i - 1, queue.get(i));\n        }\n        int last = queue.size() - 1;\n        queue.set(last, queue.get(0));']),
    same: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static void nextTurn(List<Integer> queue) {
        // nothing reaches the list
    }

    public static void main(String[] args) {
        // This part reads queue.
        Scanner in = new Scanner(System.in);
        List<Integer> queue = new ArrayList<>();
        while (in.hasNextInt()) queue.add(in.nextInt());

        for (int x : queue) System.out.print(x + " ");
        System.out.println();
    }
}
`,
  },
  pour: {
    spill: swap(s.pour, ['        int amount = room - bottles[1];\n        if (bottles[0] < amount) {\n            amount = bottles[0];\n        }', '        int amount = bottles[0];']),
    magic: swap(s.pour, ['        }\n        bottles[0] -= amount;', '        }']),
  },
  'in-place': {
    spoiled: swap(s['in-place'], ['= new ArrayList<>(row)', '= row']),
    movers: swap(s['in-place'], ['if (own', 'if (!own']),
  },
}
export default slips
