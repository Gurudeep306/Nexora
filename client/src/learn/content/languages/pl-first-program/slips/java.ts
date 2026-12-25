import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

const slips: PackSlips = {
  'two-lines': {
    copied: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("I can code");
        System.out.println("I can code");
    }
}
`,
    replaced: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("This is my first program");
    }
}
`,
  },
  board: {
    'one-line': prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Train 12951 Mumbai to Delhi Platform 3");
    }
}
`,
    small: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("train 12951");
        System.out.println("mumbai to delhi");
        System.out.println("platform 3");
    }
}
`,
  },
  'marks-table': {
    spaces: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Name    Marks");
        System.out.println("Asha    92");
        System.out.println("Result: \"pass\"");
    }
}
`,
    'no-quotes': prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Name\tMarks");
        System.out.println("Asha\t92");
        System.out.println("Result: pass");
    }
}
`,
  },
  quiet: {
    'too-much': prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Marks saved");
        // System.out.println("debug: step 2");
        // System.out.println("Goodbye");
    }
}
`,
    inside: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("Marks saved");
        System.out.println("// debug: step 2");
        System.out.println("Goodbye");
    }
}
`,
  },
  'fix-change': {
    'same-order': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads paid, first and second.
        Scanner in = new Scanner(System.in);
        int paid = in.nextInt();
        int first = in.nextInt();
        int second = in.nextInt();

        System.out.println("Change: " + ((paid - first) + second));
    }
}
`,
    one: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads paid, first and second.
        Scanner in = new Scanner(System.in);
        int paid = in.nextInt();
        int first = in.nextInt();
        int second = in.nextInt();

        System.out.println("Change: " + (paid - first));
    }
}
`,
  },
}
export default slips
