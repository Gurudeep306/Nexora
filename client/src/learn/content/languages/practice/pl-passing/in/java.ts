import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    'clock-on': {
      starter: prog`
import java.util.Scanner;

public class Main {
    static void moveOn(int[] clock, int passed) {
        // your code here: clock[0] is the hour, clock[1] the minute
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
      idiom: '`LocalTime` never changes: `time.plusMinutes(20)` hands you a new time, and you have to keep it.',
    },
    'back-of-queue': {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static void nextTurn(List<Integer> queue) {
        // your code here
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
      idiom: 'The library has it: `Collections.rotate(queue, -1)`.',
    },
    pour: {
      starter: prog`
import java.util.Scanner;

public class Main {
    static void pour(int[] bottles, int room) {
        // your code here: bottles[0] is the first, bottles[1] the second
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
      idiom: '`Math.min(bottles[0], room - bottles[1])` finds the smaller one in a single line.',
    },
    'in-place': {
      starter: prog`
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Scanner;

public class Main {
    static int inPlace(List<Integer> row) {
        // this sorts the caller's own row
        Collections.sort(row);
        return 0; // your code here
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
      idiom: 'Two `Integer` objects are compared with `equals`. `==` asks if they are the same object.',
    },
  },
}
export default pack
