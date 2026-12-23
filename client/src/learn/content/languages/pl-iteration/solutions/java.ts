import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, NUMS } from '../in/java'

const LIST = ['util.ArrayList', 'util.List', 'util.Scanner']

const solutions: PackSolutions = {
  groups: main(
    LIST,
    NUMS +
      prog`
        var it = xs.iterator();
        while (it.hasNext()) {
            int many = it.next();
            int sum = 0;
            for (int k = 0; k < many; k++) sum += it.next();
            System.out.println(sum);
        }
`,
  ),
  winners: main(
    ['util.ArrayList', 'util.Comparator', 'util.List', 'util.Scanner'],
    prog`
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        List<String> names = new ArrayList<>();
        for (int i = 0; i < n; i++) names.add(in.next());
        List<Row> rows = new ArrayList<>();
        for (String name : names) rows.add(new Row(name, in.nextInt()));
        rows.sort(Comparator.comparing(Row::mark).reversed());
        for (int i = 0; i < n; i++) System.out.println((i + 1) + " " + rows.get(i).name());
`,
    '    record Row(String name, int mark) {}\n\n',
  ),
  sale: main(
    LIST,
    NUMS +
      prog`
        List<Integer> fresh = xs.stream().filter(p -> p >= 100).map(p -> p - 10).toList();
        for (int p : fresh) System.out.println(p);
        System.out.println("total " + fresh.stream().reduce(0, Integer::sum));
`,
  ),
  mirror: main(
    ['util.Scanner', 'util.stream.IntStream'],
    prog`
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int k = in.nextInt();
        IntStream.iterate(n + 1, x -> x + 1)
                .filter(x -> mirror(x))
                .limit(k)
                .forEach(x -> System.out.println(x));
`,
    prog`
    static boolean mirror(int x) {
        String s = "" + x;
        return s.equals(new StringBuilder(s).reverse().toString());
    }

`,
  ),
  turns: main(
    ['util.Scanner', 'util.function.IntSupplier'],
    prog`
        Scanner in = new Scanner(System.in);
        IntSupplier first = steps(in.nextInt());
        IntSupplier second = steps(in.nextInt());
        while (true) {
            int x = first.getAsInt();
            int y = second.getAsInt();
            if (x == 0 && y == 0) break;
            if (x != 0) System.out.println(x);
            if (y != 0) System.out.println(y);
        }
`,
    prog`
    // Each call hands out one number. 0 means: it is over.
    static IntSupplier steps(int start) {
        int[] x = {start};
        return () -> {
            int now = x[0];
            if (now <= 1) {
                x[0] = 0;
            } else {
                x[0] = now % 2 == 0 ? now / 2 : 3 * now + 1;
            }
            return now;
        };
    }

`,
  ),
}
export default solutions
