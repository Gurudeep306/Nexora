import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter
const HERE = '// your code here'

const solutions: PackSolutions = {
  totals: swap(starter('totals'), ['total = new TreeMap<>();\n        // your code here: fill total', 'total = sales.stream().collect(Collectors.groupingBy(\n                Sale::city, TreeMap::new, Collectors.summingInt(Sale::amount)));']),
  primes: swap(starter('primes'), [HERE, 'IntStream.iterate(from, x -> x + 1)\n                .filter(Main::isPrime)\n                .limit(n)\n                .forEach(System.out::println);']),
  vocabulary: swap(starter('vocabulary'), [HERE, 'lines.stream()\n                .flatMap(l -> Arrays.stream(l.split(" ")))\n                .map(String::toLowerCase)\n                .distinct()\n                .sorted()\n                .forEach(System.out::println);']),
  'first-with': swap(starter('first-with'), [HERE, 'System.out.println(names.stream()\n                    .filter(n -> n.startsWith(start))\n                    .findFirst()\n                    .map(String::toUpperCase)\n                    .orElse("-"));']),
}
export default solutions
