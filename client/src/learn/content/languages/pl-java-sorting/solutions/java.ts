import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter
const HERE = '// your code here'

const solutions: PackSolutions = {
  times: swap(starter('times'), [`${HERE}\n        return 0;`, 'if (hour != o.hour) return Integer.compare(hour, o.hour);\n        return Integer.compare(minute, o.minute);']),
  merit: swap(starter('merit'), [HERE, 'xs.sort(Comparator.comparingInt(Student::marks).reversed()\n                .thenComparing(Student::name));']),
  zeros: swap(starter('zeros'), [HERE, 'xs.sort(Comparator.comparing(x -> x == 0));']),
  nearest: swap(starter('nearest'), [HERE, 'xs.sort(Comparator.comparingLong((Integer n) -> Math.abs((long) n - x))\n                .thenComparing(n -> n));']),
}
export default solutions
