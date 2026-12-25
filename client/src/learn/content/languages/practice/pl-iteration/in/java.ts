import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    better: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n, the old marks and the new ones.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        int[] old = new int[n];
        int[] now = new int[n];
        for (int i = 0; i < n; i++) old[i] = in.nextInt();
        for (int i = 0; i < n; i++) now[i] = in.nextInt();

        int count = 0;
        int gained = 0;
        // your code here
        System.out.println(count + " " + gained);
    }
}
`,
      idiom: 'A for-each loop knows no position. For two arrays side by side, use one `i`.',
    },
    bicycle: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads price and money, day by day.
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        List<Integer> money = new ArrayList<>();
        while (in.hasNextInt()) money.add(in.nextInt());

        int day = 0;    // your code here
        System.out.println(day > 0 ? day : "not yet");
    }
}
`,
      idiom: 'A plain loop is best here. A stream does not remember a sum from item to item.',
    },
    'short-name': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the line name.
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();

        System.out.println(name);    // your code here
    }
}
`,
      idiom: '`Character.isUpperCase(first)` asks the same, and knows letters outside `A` to `Z` too.',
    },
    'empty-shop': {
      starter: prog`
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Scanner;

public class Main {
    record Visit(int in, int out) {}

    public static void main(String[] args) {
        // This part reads the visits.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        List<Visit> visits = new ArrayList<>();
        for (int i = 0; i < n; i++) visits.add(new Visit(in.nextInt(), in.nextInt()));

        int empty = 0;    // your code here
        System.out.println(empty);
    }
}
`,
      idiom: '`Comparator.comparing(Visit::in)` says by what to sort. Each pair moves as a whole.',
    },
  },
}
export default pack
