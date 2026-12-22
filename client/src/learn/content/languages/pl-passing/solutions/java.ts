import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  thrice: prog`
import java.util.Scanner;

public class Main {
    static int grow(int n) {
        return n + 10;
    }

    public static void main(String[] args) {
        int x = new Scanner(System.in).nextInt();
        x = grow(x);
        x = grow(x);
        x = grow(x);
        System.out.println(x);
    }
}
`,
  swap: prog`
import java.util.Scanner;

public class Main {
    static void swap(int[] xs) {
        int old = xs[0];
        xs[0] = xs[1];
        xs[1] = old;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int[] pair = {in.nextInt(), in.nextInt()};
        swap(pair);
        System.out.println(pair[0] + " " + pair[1]);
    }
}
`,
  raise: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static void raiseAll(int[] xs, int k) {
        for (int i = 0; i < xs.length; i++) xs[i] += k;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int k = in.nextInt();
        in.nextLine();
        String[] words = in.nextLine().split(" ");
        int[] xs = new int[words.length];
        for (int i = 0; i < xs.length; i++) xs[i] = Integer.parseInt(words[i]);
        raiseAll(xs, k);
        List<String> out = new ArrayList<>();
        for (int x : xs) out.add("" + x);
        System.out.println(String.join(" ", out));
    }
}
`,
  middle: prog`
import java.util.Arrays;
import java.util.Scanner;

public class Main {
    static int middle(int[] xs) {
        int[] own = xs.clone();
        Arrays.sort(own);
        return own[own.length / 2];
    }

    public static void main(String[] args) {
        String[] words = new Scanner(System.in).nextLine().split(" ");
        int[] xs = new int[words.length];
        for (int i = 0; i < xs.length; i++) xs[i] = Integer.parseInt(words[i]);
        System.out.println(middle(xs));
        String line = "";
        for (int x : xs) line += x + " ";
        System.out.println(line.trim());
    }
}
`,
  cheer: prog`
import java.util.Scanner;

public class Main {
    static String shout(String s) {
        return s + "!";
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String word = in.next();
        int n = in.nextInt();
        for (int i = 0; i < n; i++) word = shout(word);
        System.out.println(word);
    }
}
`,
}
export default solutions
