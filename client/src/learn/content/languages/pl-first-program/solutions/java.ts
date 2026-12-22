import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'two-lines': prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("I can code");
        System.out.println("This is my first program");
    }
}
`,
  board: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Train 12951");
        System.out.println("Mumbai to Delhi");
        System.out.println("Platform 3");
    }
}
`,
  'marks-table': prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Name\tMarks");
        System.out.println("Asha\t92");
        System.out.println("Result: \"pass\"");
    }
}
`,
  quiet: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Marks saved");
        // System.out.println("debug: step 2");
        System.out.println("Goodbye");
    }
}
`,
  'fix-change': prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Change: " + (100 - (30 + 20)));
    }
}
`,
}
export default solutions
