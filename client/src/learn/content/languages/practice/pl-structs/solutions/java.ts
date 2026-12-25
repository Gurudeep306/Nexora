import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  fits: prog`
import java.util.Scanner;

public class Main {
    record Rect(int width, int height) {}

    static boolean fits(Rect parcel, Rect box) {
        boolean straight = parcel.width() <= box.width() && parcel.height() <= box.height();
        boolean turned = parcel.height() <= box.width() && parcel.width() <= box.height();
        return straight || turned;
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
  compass: prog`
import java.util.Scanner;

public class Main {
    enum Direction { NORTH, EAST, SOUTH, WEST }

    static Direction turned(Direction d, char step) {
        int steps = step == 'R' ? 1 : 3;
        return Direction.values()[(d.ordinal() + steps) % 4];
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
  points: prog`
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

        teams.sort((a, b) -> {
            if (a.points() != b.points()) {
                return b.points() - a.points();
            }
            return b.runs() - a.runs();
        });
        for (Team t : teams) System.out.println(t.name());
    }
}
`,
  rooms: prog`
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
            for (Room room : rooms) {
                if (!room.taken && room.beds >= group) {
                    if (best == null || room.beds < best.beds) {
                        best = room;
                    }
                }
            }
            if (best == null) {
                System.out.println("none");
            } else {
                System.out.println(best.number);
                best.taken = true;
            }
        }
    }
}
`,
}
export default solutions
