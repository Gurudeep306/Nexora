import type { PackSolutions } from '../../pack'
import { java } from '../../javaProgram'
import { prog } from '../../prog'
import { NUMBERS } from '../in/java'

const solutions: PackSolutions = {
  words: java(
    prog`
Scanner in = new Scanner(System.in);
List<String> list = new ArrayList<>();
Set<String> set = new HashSet<>();
while (in.hasNext()) {
    String word = in.next();
    list.add(word);
    set.add(word);
}
System.out.println(list.size() + " " + set.size());
`,
    { uses: 'util.ArrayList util.HashSet util.List util.Scanner util.Set' },
  ),
  total: java(
    prog`
${NUMBERS.trim()}
Set<Integer> once = new HashSet<>(xs);
System.out.println(total(xs) + " " + total(once));
`,
    {
      uses: 'util.ArrayList util.Collection util.HashSet util.List util.Scanner util.Set',
      helpers: prog`
static int total(Collection<Integer> xs) {
    int sum = 0;
    for (int x : xs) sum += x;
    return sum;
}
`,
    },
  ),
  'take-out': java(
    prog`
Scanner in = new Scanner(System.in);
int x = in.nextInt();
List<Integer> xs = new ArrayList<>();
while (in.hasNextInt()) xs.add(in.nextInt());
xs.remove(Integer.valueOf(x));
System.out.println(xs);
`,
    { uses: 'util.ArrayList util.List util.Scanner' },
  ),
  'keep-order': java(
    prog`
${NUMBERS.trim()}
List<Integer> copy = new ArrayList<>(xs);
Collections.sort(copy);
System.out.println(copy);
System.out.println(xs);
`,
    { uses: 'util.ArrayList util.Collections util.List util.Scanner' },
  ),
}
export default solutions
