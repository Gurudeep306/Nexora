import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  rangoli: {
    flat: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("*");
        System.out.println("***");
        System.out.println("*****");
        System.out.println("***");
        System.out.println("*");
    }
}
`,
    half: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("  *");
        System.out.println(" ***");
        System.out.println("*****");
    }
}
`,
  },
  'one-line': {
    one: swap(s['one-line'], ['print(" -> Mumbai")', 'println(" -> Mumbai")']),
    glued: swap(s['one-line'], ['" -> Mumbai"', '"->Mumbai"'], ['" -> Goa"', '"->Goa"']),
  },
  'clean-up': {
    test: swap(s['clean-up'], ['// System', 'System']),
    order: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("3. Nagpur");
        // System.out.println("test 123");
        System.out.println("1. Mumbai");
        System.out.println("2. Nashik");
    }
}
`,
  },
  program: {
    bare: swap(s.program, ['\\"Take an umbrella\\"', 'Take an umbrella'], ['\\"Go\\"', 'Go']),
    spaces: swap(s.program, ['"\\tprint', '"    print']),
  },
}
export default slips
