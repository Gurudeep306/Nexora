import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/java'

const slips: PackSlips = {
  welcome: {
    space: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String city = in.nextLine();
        System.out.println("Welcome to" + city + "!");
    }
}
`,
    word: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String city = in.nextLine();
        System.out.println("Welcome to city!");
    }
}
`,
    loose: swap(solutions.welcome, ['"!"', '" !"']),
  },
  surname: {
    order: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String first = in.nextLine();
        String last = in.nextLine();
        System.out.println(first + ", " + last);
    }
}
`,
    comma: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String first = in.nextLine();
        String last = in.nextLine();
        System.out.println(last + " , " + first);
    }
}
`,
    tight: swap(solutions.surname, ['", "', '","']),
  },
  area: {
    sum: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int width = in.nextInt();
        int height = in.nextInt();
        System.out.println(width + height);
    }
}
`,
    square: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int width = in.nextInt();
        int height = in.nextInt();
        System.out.println(width * width);
    }
}
`,
  },
  column: {
    narrow: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int c = in.nextInt();

        System.out.printf("%4d%n", a);
        System.out.printf("%4d%n", b);
        System.out.printf("%4d%n", c);
    }
}
`,
    left: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads a, b and c.
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int c = in.nextInt();

        System.out.printf("%-5d%n", a);
        System.out.printf("%-5d%n", b);
        System.out.printf("%-5d%n", c);
    }
}
`,
  },
  three: {
    'no-flush': prog`
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws java.io.IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(in.readLine());
        long a = Long.parseLong(st.nextToken());
        long b = Long.parseLong(st.nextToken());
        long c = Long.parseLong(st.nextToken());
        PrintWriter out = new PrintWriter(System.out);
        out.println(a + b + c);
    }
}
`,
    two: prog`
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws java.io.IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(in.readLine());
        long a = Long.parseLong(st.nextToken());
        long b = Long.parseLong(st.nextToken());
        long c = Long.parseLong(st.nextToken());
        PrintWriter out = new PrintWriter(System.out);
        out.println(a + b);
        out.flush();
    }
}
`,
    average: prog`
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws java.io.IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(in.readLine());
        long a = Long.parseLong(st.nextToken());
        long b = Long.parseLong(st.nextToken());
        long c = Long.parseLong(st.nextToken());
        PrintWriter out = new PrintWriter(System.out);
        out.println((a + b + c) / 3);
        out.flush();
    }
}
`,
    small: swap(solutions.three, ['println(a + b + c)', 'println((int) (a + b + c))']),
  },
}
export default slips
