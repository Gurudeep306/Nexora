import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'last-empty': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads customers.
        Scanner in = new Scanner(System.in);
        List<Integer> customers = new ArrayList<>();
        while (in.hasNextInt()) customers.add(in.nextInt());

        int hour = 0;
        int last = 0;
        for (int count : customers) {
            hour++;
            if (count == 0) {
                last = hour;
            }
        }
        System.out.println(last);
    }
}
`,
  cinema: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static int inside = 0;

    static void enter() {
        inside++;
    }

    static void leave() {
        inside--;
    }

    public static void main(String[] args) {
        // This part reads moves.
        Scanner in = new Scanner(System.in);
        List<Integer> moves = new ArrayList<>();
        while (in.hasNextInt()) moves.add(in.nextInt());

        for (int move : moves) {
            if (move == 1) {
                enter();
            } else {
                leave();
            }
        }
        System.out.println(inside);
    }
}
`,
  'best-week': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads weeks and km.
        Scanner in = new Scanner(System.in);
        int weeks = in.nextInt();
        List<Integer> km = new ArrayList<>();
        while (in.hasNextInt()) km.add(in.nextInt());

        int best = 0;
        int most = -1;
        for (int week = 0; week < weeks; week++) {
            int sum = 0;
            for (int day = 0; day < 4; day++) {
                sum += km.get(week * 4 + day);
            }
            if (sum > most) {
                most = sum;
                best = week + 1;
            }
        }
        System.out.println(best + " " + most);
    }
}
`,
  bell: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static int last = -5;

    static boolean ring(int now) {
        if (now - last < 5) {
            return false;
        }
        last = now;
        return true;
    }

    public static void main(String[] args) {
        // This part reads presses.
        Scanner in = new Scanner(System.in);
        List<Integer> presses = new ArrayList<>();
        while (in.hasNextInt()) presses.add(in.nextInt());

        int rings = 0;
        for (int now : presses) {
            if (ring(now)) {
                rings++;
            }
        }
        System.out.println(rings);
    }
}
`,
}
export default solutions
