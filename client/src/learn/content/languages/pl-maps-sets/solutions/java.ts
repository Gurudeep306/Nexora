import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main } from '../in/java'

const IN = '        Scanner in = new Scanner(System.in);\n'

const solutions: PackSolutions = {
  'phone-book': main(
    IN +
      prog`
        int n = in.nextInt();
        Map<String, Integer> book = new HashMap<>();
        for (int i = 0; i < n; i++) {
            book.put(in.next(), in.nextInt());
        }
        String name = in.next();
        if (book.containsKey(name)) {
            System.out.println(book.get(name));
        } else {
            System.out.println("none");
        }
`,
    ['HashMap', 'Map', 'Scanner'],
  ),
  'no-repeats': main(
    IN +
      prog`
        Set<Integer> seen = new HashSet<>();
        while (in.hasNextInt()) {
            int x = in.nextInt();
            if (seen.add(x)) {      // true if it was new
                System.out.println(x);
            }
        }
`,
    ['HashSet', 'Scanner', 'Set'],
  ),
  anagram: main(
    IN +
      prog`
        String a = in.next(), b = in.next();
        Map<Character, Integer> count = new HashMap<>();
        for (char c : a.toCharArray()) {
            count.merge(c, 1, Integer::sum);
        }
        for (char c : b.toCharArray()) {
            count.merge(c, -1, Integer::sum);
        }
        boolean same = true;
        for (int n : count.values()) {
            if (n != 0) same = false;
        }
        System.out.println(same ? "yes" : "no");
`,
    ['HashMap', 'Map', 'Scanner'],
  ),
  'word-count': main(
    IN +
      prog`
        Map<String, Integer> count = new TreeMap<>();
        while (in.hasNext()) {
            count.merge(in.next(), 1, Integer::sum);
        }
        for (var e : count.entrySet()) {
            System.out.println(e.getKey() + " " + e.getValue());
        }
`,
    ['Map', 'Scanner', 'TreeMap'],
  ),
  walk: main(
    IN +
      prog`
        String moves = in.next();
        int x = 0, y = 0;
        Set<Point> seen = new HashSet<>();
        seen.add(new Point(0, 0));
        for (char m : moves.toCharArray()) {
            if (m == 'L') x--;
            else if (m == 'R') x++;
            else if (m == 'U') y++;
            else y--;
            seen.add(new Point(x, y));
        }
        System.out.println(seen.size());
`,
    ['HashSet', 'Scanner', 'Set'],
    '    record Point(int x, int y) {}\n\n',
  ),
}
export default solutions
