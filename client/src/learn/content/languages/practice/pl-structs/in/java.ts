import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    fits: {
      starter: prog`
import java.util.Scanner;

public class Main {
    record Rect(int width, int height) {}

    static boolean fits(Rect parcel, Rect box) {
        return parcel.equals(box); // your code here
    }

    public static void main(String[] args) {
        // This part reads the parcel and the box.
        Scanner in = new Scanner(System.in);
        Rect parcel = new Rect(in.nextInt(), in.nextInt());
        Rect box = new Rect(in.nextInt(), in.nextInt());

        System.out.println(fits(parcel, box) ? "yes" : "no");
    }
}
`,
      idiom: 'A `record` compares its fields with `equals`. For "fits into", you write the rule yourself.',
    },
    compass: {
      starter: prog`
import java.util.Scanner;

public class Main {
    enum Direction { NORTH, EAST, SOUTH, WEST }

    static Direction turned(Direction d, char step) {
        return step == 'R' ? Direction.EAST : d; // your code here
    }

    public static void main(String[] args) {
        // This part reads the steps, one letter after the other.
        Scanner in = new Scanner(System.in);
        String steps = in.next();

        Direction d = Direction.NORTH;
        for (char step : steps.toCharArray()) d = turned(d, step);
        System.out.println(d.name().toLowerCase());
    }
}
`,
      idiom: 'A `switch` that names all four directions is longer, but goes on working if someone changes their order.',
    },
    points: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    record Team(String name, int points, int runs) {}

    public static void main(String[] args) {
        // This part reads the teams.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        List<Team> teams = new ArrayList<>();
        for (int i = 0; i < n; i++) teams.add(new Team(in.next(), in.nextInt(), in.nextInt()));

        // your code here
        for (Team t : teams) System.out.println(t.name());
    }
}
`,
      idiom: 'In words: `Comparator.comparing(Team::points).thenComparing(Team::runs).reversed()`.',
    },
    rooms: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static class Room {
        int number;
        int beds;
        boolean taken = false;

        Room(int number, int beds) {
            this.number = number;
            this.beds = beds;
        }
    }

    public static void main(String[] args) {
        // This part reads the rooms.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        List<Room> rooms = new ArrayList<>();
        for (int i = 0; i < n; i++) rooms.add(new Room(in.nextInt(), in.nextInt()));

        // This part reads one group after the other.
        while (in.hasNextInt()) {
            int group = in.nextInt();
            Room best = null;    // the best room so far
            // your code here
            if (best == null) {
                System.out.println("none");
            } else {
                System.out.println(best.number);
                // and here
            }
        }
    }
}
`,
      idiom: '`best` is a second arrow to the room in the list. So `best.taken = true` changes that very room.',
    },
  },
}
export default pack
