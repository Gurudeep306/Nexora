import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'clock-on': prog`
import java.util.Scanner;

public class Main {
    static void moveOn(int[] clock, int passed) {
        clock[1] += passed;
        if (clock[1] >= 60) {
            clock[1] -= 60;
            clock[0] = (clock[0] + 1) % 24;
        }
    }

    public static void main(String[] args) {
        // This part reads hour, minute and passed.
        Scanner in = new Scanner(System.in);
        int hour = in.nextInt();
        int minute = in.nextInt();
        int passed = in.nextInt();

        int[] clock = {hour, minute};
        moveOn(clock, passed);
        System.out.println(clock[0] + " " + clock[1]);
    }
}
`,
  'back-of-queue': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static void nextTurn(List<Integer> queue) {
        int first = queue.get(0);
        for (int i = 1; i < queue.size(); i++) {
            queue.set(i - 1, queue.get(i));
        }
        int last = queue.size() - 1;
        queue.set(last, first);
    }

    public static void main(String[] args) {
        // This part reads queue.
        Scanner in = new Scanner(System.in);
        List<Integer> queue = new ArrayList<>();
        while (in.hasNextInt()) queue.add(in.nextInt());

        nextTurn(queue);
        for (int x : queue) System.out.print(x + " ");
        System.out.println();
    }
}
`,
  pour: prog`
import java.util.Scanner;

public class Main {
    static void pour(int[] bottles, int room) {
        int amount = room - bottles[1];
        if (bottles[0] < amount) {
            amount = bottles[0];
        }
        bottles[0] -= amount;
        bottles[1] += amount;
    }

    public static void main(String[] args) {
        // This part reads first, second and room.
        Scanner in = new Scanner(System.in);
        int first = in.nextInt();
        int second = in.nextInt();
        int room = in.nextInt();

        int[] bottles = {first, second};
        pour(bottles, room);
        System.out.println(bottles[0] + " " + bottles[1]);
    }
}
`,
  'in-place': prog`
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Scanner;

public class Main {
    static int inPlace(List<Integer> row) {
        List<Integer> own = new ArrayList<>(row);
        Collections.sort(own);
        int count = 0;
        for (int i = 0; i < row.size(); i++) {
            if (own.get(i).equals(row.get(i))) {
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        // This part reads row.
        Scanner in = new Scanner(System.in);
        List<Integer> row = new ArrayList<>();
        while (in.hasNextInt()) row.add(in.nextInt());

        System.out.println(inPlace(row));
        for (int height : row) System.out.print(height + " ");
        System.out.println();
    }
}
`,
}
export default solutions
