import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  welcome: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String city = in.nextLine();
        System.out.println("Welcome to " + city + "!");
    }
}
`,
  surname: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String first = in.nextLine();
        String last = in.nextLine();
        System.out.println(last + ", " + first);
    }
}
`,
  area: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int width = in.nextInt();
        int height = in.nextInt();
        System.out.println(width * height);
    }
}
`,
  column: prog`
public class Main {
    public static void main(String[] args) {
        System.out.printf("%5d%n", 5);
        System.out.printf("%5d%n", 50);
        System.out.printf("%5d%n", 500);
    }
}
`,
  three: prog`
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws java.io.IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        PrintWriter out = new PrintWriter(System.out);
        StringTokenizer st = new StringTokenizer(in.readLine());
        long a = Long.parseLong(st.nextToken());
        long b = Long.parseLong(st.nextToken());
        long c = Long.parseLong(st.nextToken());
        out.println(a + b + c);
        out.flush();
    }
}
`,
}
export default solutions
