import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    rangoli: {
      starter: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("  *");
        // the other four lines
    }
}
`,
      idiom: 'Five short prints are fine. A text of several lines can also stand between `"""` and `"""`.',
    },
    'one-line': {
      starter: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Pune");
        System.out.println(" -> Mumbai");
        System.out.println(" -> Goa");
    }
}
`,
      idiom: '`print` for the pieces, `println` for the last one: just like this.',
    },
    'clean-up': {
      starter: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("3. Nagpur");
        System.out.println("test 123");
        System.out.println("1. Mumbai");
        System.out.println("2. Nashik");
    }
}
`,
      idiom: 'Test lines often go to `System.err`, which is kept apart from the real output.',
    },
    program: {
      starter: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("if rain:");
        // two more lines
    }
}
`,
      idiom: 'Between `"""` and `"""`, a quote needs no backslash.',
    },
  },
}
export default pack
