import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  joined: {
    over: swap(s.joined, ['        for (int x : b) {\n            fresh.add(x);\n        }', '        for (int i = 0; i < b.size(); i++) {\n            if (i < fresh.size()) fresh.set(i, b.get(i));\n            else fresh.add(b.get(i));\n        }\n        while (fresh.size() < a.size() + b.size()) fresh.add(0);']),
    turned: swap(s.joined, ['        List<Integer> fresh = new ArrayList<>(a);\n        for (int x : b) {', '        List<Integer> fresh = new ArrayList<>(b);\n        for (int x : a) {']),
    grown: swap(s.joined, ['new ArrayList<>(a);', 'a;']),
  },
  photos: {
    'same-boxes': swap(s.photos, ['            int[] photo = new int[3];\n            for (int i = 0; i < 3; i++) {\n                photo[i] = boxes[i];\n            }\n            photos.add(photo);', '            photos.add(boxes);']),
    morning: swap(s.photos, ['            int box = in.nextInt();\n            boxes[box - 1]++;', '            int box = in.nextInt();'], ['            photos.add(photo);', '            photos.add(photo);\n            boxes[box - 1]++;']),
    'today-only': swap(s.photos, ['            for (int i = 0; i < 3; i++) {\n                photo[i] = boxes[i];\n            }', '            photo[box - 1]++;']),
  },
  highest: {
    'second-time': swap(s.highest, ['(stack.size() >', '(stack.size() >=']),
    'never-returns': swap(s.highest, ['            if (word.equals("-")) {\n                stack.remove(stack.size() - 1);\n            } else {', '            if (!word.equals("-")) {']),
    'not-a-copy': swap(s.highest, ['        List<String> stack = new ArrayList<>();', '        List<String> stack = new ArrayList<>();\n        int highest = 0;'], ['                if (stack.size() > best.size()) {\n                    best = new ArrayList<>(stack);', '                if (stack.size() > highest) {\n                    highest = stack.size();\n                    best = stack;']),
  },
  named: {
    names: swap(s.named, ['import java.util.HashMap;\nimport java.util.HashSet;', 'import java.util.ArrayList;\nimport java.util.HashMap;\nimport java.util.HashSet;\nimport java.util.List;'], ['Set<Integer> alive = new HashSet<>(holds.values());', 'List<Integer> alive = new ArrayList<>(holds.values());']),
    'every-new': swap(s.named, ['        Set<Integer> alive = new HashSet<>(holds.values());', '        Set<Integer> alive = new HashSet<>();\n        for (int block = 1; block <= made; block++) alive.add(block);']),
  },
}
export default slips
