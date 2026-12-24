import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'digits-back': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        System.out.println(n % 10);
        n = n / 10;
        while (n > 0) {
            System.out.println(n % 10);
            n = n / 10;
        }
    }
}
`,
  rain: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads rain.
        Scanner in = new Scanner(System.in);
        List<Integer> rain = new ArrayList<>();
        while (in.hasNextInt()) rain.add(in.nextInt());

        int total = 0;
        int wet = 0;
        for (int mm : rain) {
            total += mm;
            if (mm > 0) {
                wet++;
            }
        }
        System.out.println(total + " " + wet);
    }
}
`,
  over: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads balls.
        Scanner in = new Scanner(System.in);
        List<Integer> balls = new ArrayList<>();
        while (in.hasNextInt()) balls.add(in.nextInt());

        int runs = 0;
        int wickets = 0;
        for (int ball : balls) {
            if (ball == -1) {
                wickets++;
            } else {
                runs += ball;
            }
        }
        System.out.println(runs + "/" + wickets);
    }
}
`,
  'runner-up': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads scores.
        Scanner in = new Scanner(System.in);
        List<Integer> scores = new ArrayList<>();
        while (in.hasNextInt()) scores.add(in.nextInt());

        int highest = scores.get(0);
        for (int score : scores) {
            if (score > highest) {
                highest = score;
            }
        }
        int second = 0;
        boolean found = false;
        for (int score : scores) {
            if (score < highest && (!found || score > second)) {
                second = score;
                found = true;
            }
        }
        if (found) {
            System.out.println(second);
        } else {
            System.out.println("none");
        }
    }
}
`,
}
export default solutions
