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
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads paid, first and second.
        Scanner in = new Scanner(System.in);
        int paid = in.nextInt();
        int first = in.nextInt();
        int second = in.nextInt();

        System.out.println("Change: " + (paid - (first + second)));
    }
}
`,
}
export default solutions
