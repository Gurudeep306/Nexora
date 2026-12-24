import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rangoli: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("  *");
        System.out.println(" ***");
        System.out.println("*****");
        System.out.println(" ***");
        System.out.println("  *");
    }
}
`,
  'one-line': prog`
public class Main {
    public static void main(String[] args) {
        System.out.print("Pune");
        System.out.print(" -> Mumbai");
        System.out.println(" -> Goa");
    }
}
`,
  'clean-up': prog`
public class Main {
    public static void main(String[] args) {
        // System.out.println("test 123");
        System.out.println("1. Mumbai");
        System.out.println("2. Nashik");
        System.out.println("3. Nagpur");
    }
}
`,
  program: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("if rain:");
        System.out.println("\tprint(\"Take an umbrella\")");
        System.out.println("print(\"Go\")");
    }
}
`,
}
export default solutions
