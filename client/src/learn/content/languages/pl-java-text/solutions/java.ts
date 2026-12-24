import type { PackSolutions } from '../../pack'
import { swap } from '../../swap'
import pack from '../in/java'

/* Each one is the starter with the missing lines written in. */
const starter = (id: string) => (pack.makes[id] as { starter: string }).starter
const HERE = '// your code here'

const solutions: PackSolutions = {
  quit: swap(starter('quit'), [HERE, 'if (line.strip().equalsIgnoreCase("quit")) count++;']),
  pack: swap(starter('pack'), [
    HERE,
    `int i = 0;
        while (i < s.length()) {
            int j = i;
            while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
            sb.append(s.charAt(i)).append(j - i);
            i = j;
        }`,
  ]),
  bill: swap(starter('bill'), [HERE, 'System.out.printf("%-8s%7.2f%n", name, price);']),
  'sum-text': swap(starter('sum-text'), [HERE, 'Matcher m = Pattern.compile("\\\\d+").matcher(line);\n        while (m.find()) sum += Integer.parseInt(m.group());']),
}
export default solutions
