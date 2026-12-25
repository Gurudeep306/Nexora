import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  better: prog`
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
        for (int i = 0; i < n; i++) {
            if (now[i] > old[i]) {
                count++;
                gained += now[i] - old[i];
            }
        }
        System.out.println(count + " " + gained);
    }
}
`,
  bicycle: prog`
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

        int saved = 0;
        int day = 0;
        for (int i = 0; i < money.size(); i++) {
            saved += money.get(i);
            if (saved >= price) {
                day = i + 1;
                break;
            }
        }
        System.out.println(day > 0 ? day : "not yet");
    }
}
`,
  'short-name': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the line name.
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();

        StringBuilder result = new StringBuilder();
        for (String word : name.split(" ")) {
            char first = word.charAt(0);
            if (first >= 'A' && first <= 'Z') {
                result.append(first);
            }
        }
        System.out.println(result);
    }
}
`,
  'empty-shop': prog`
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

        visits.sort(Comparator.comparing(Visit::in));
        int empty = 0;
        int latest = visits.get(0).out();
        for (Visit visit : visits) {
            if (visit.in() > latest) {
                empty += visit.in() - latest;
            }
            latest = Math.max(latest, visit.out());
        }
        System.out.println(empty);
    }
}
`,
}
export default solutions
