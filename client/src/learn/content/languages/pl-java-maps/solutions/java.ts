import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter

const solutions: PackSolutions = {
  translate: swap(starter('translate'), ['// your code here', 'System.out.println(map.getOrDefault(word, word));']),
  seats: swap(starter('seats'), [
    '    // your code here\n',
    '    @Override\n    public boolean equals(Object o) {\n        return o instanceof Seat s && row == s.row && no == s.no;\n    }\n\n    @Override\n    public int hashCode() {\n        return Objects.hash(row, no);\n    }\n',
  ]),
  spent: swap(starter('spent'), ['// your code here', 'total.merge(name, amount, Integer::sum);'], ['// print the totals', 'for (var e : total.entrySet()) {\n            System.out.println(e.getKey() + " " + e.getValue());\n        }']),
  'first-seen': swap(starter('first-seen'), ['// make the map', 'Map<String, Integer> count = new LinkedHashMap<>();'], ['// your code here', 'count.merge(word, 1, Integer::sum);'], ['// print it', 'for (var e : count.entrySet()) {\n            System.out.println(e.getKey() + " " + e.getValue());\n        }']),
  fare: swap(starter('fare'), ['// your code here', 'TreeMap<Integer, Integer> fares = new TreeMap<>();'], ['int price = in.nextInt();\n', 'int price = in.nextInt();\n            fares.put(from, price);\n'], ['// print the price for km', 'System.out.println(fares.floorEntry(km).getValue());']),
}
export default solutions
