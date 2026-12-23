import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = '    public static void main(String[] args) {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/ {4}}\n}\n$/, () => lines + '    }\n}\n')
const load = prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static class Parcel {
        String name;
        int kilos;
        Parcel(String name, int kilos) { this.name = name; this.kilos = kilos; }
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        List<Parcel> parcels = new ArrayList<>();
        for (int i = 0; i < n; i++) parcels.add(new Parcel(in.next(), in.nextInt()));

        int total = 0;
        for (Parcel p : parcels) total += p.kilos;
        System.out.println("Total: " + total + " kg");
        System.out.print("Parcels:");
        for (Parcel p : parcels) System.out.print(" " + p.name);
        System.out.println();
    }
}
`
const heaviest = more(
  swap(load, [MAIN, `    static Parcel heaviest(List<Parcel> parcels) {
        Parcel best = parcels.get(0);
        for (Parcel p : parcels) {
            if (p.kilos > best.kilos) best = p;
        }
        return best;
    }

${MAIN}`]),
  `
        Parcel top = heaviest(parcels);
        System.out.println("Heaviest: " + top.name + ", " + top.kilos + " kg");
`,
)
const scans = more(
  swap(
    heaviest,
    ['    static class Parcel {\n', '    enum Status { WAITING, ON_THE_WAY, DELIVERED }\n\n    static class Parcel {\n'],
    ['        int kilos;\n', '        int kilos;\n        Status status = Status.WAITING;\n'],
    [MAIN, `    static void scan(Parcel p) {
        p.status = p.status == Status.WAITING ? Status.ON_THE_WAY : Status.DELIVERED;
    }

    static int count(List<Parcel> parcels, Status status) {
        int n = 0;
        for (Parcel p : parcels) {
            if (p.status == status) n++;
        }
        return n;
    }

${MAIN}`],
  ),
  `
        while (in.hasNextInt()) scan(parcels.get(in.nextInt() - 1));
        int waiting = count(parcels, Status.WAITING);
        int onTheWay = count(parcels, Status.ON_THE_WAY);
        int delivered = count(parcels, Status.DELIVERED);
        System.out.println("Waiting " + waiting + ", on the way " + onTheWay + ", delivered " + delivered);
`,
)
const tomorrow = more(
  swap(scans, [MAIN, `    static List<Parcel> leftOver(List<Parcel> parcels) {
        List<Parcel> left = new ArrayList<>();
        for (Parcel p : parcels) {
            if (p.status != Status.DELIVERED) left.add(new Parcel(p.name, p.kilos));
        }
        return left;
    }

${MAIN}`]),
  `
        List<Parcel> left = leftOver(parcels);
        System.out.print("Tomorrow:");
        for (Parcel p : left) System.out.print(" " + p.name);
        System.out.println();
        System.out.println("Waiting tomorrow " + count(left, Status.WAITING) + ", today " + count(parcels, Status.WAITING));
`,
)

const solutions: PackSolutions = {
  load,
  heaviest,
  scans,
  tomorrow,
  rises: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static void print(List<Integer> numbers) {
        for (int i = 0; i < numbers.size(); i++) System.out.print((i > 0 ? " " : "") + numbers.get(i));
        System.out.println();
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> days = new ArrayList<>();
        while (in.hasNextInt()) days.add(in.nextInt());

        List<Integer> changes = new ArrayList<>();
        changes.add(0);
        for (int i = 1; i < days.size(); i++) changes.add(days.get(i) - days.get(i - 1));
        print(days);
        print(changes);
    }
}
`,
  credit: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static class Person {
        String name;
        int owes;
        Person(String name) { this.name = name; }
    }

    static Person find(List<Person> people, String name) {
        for (Person p : people) {
            if (p.name.equals(name)) return p;
        }
        Person fresh = new Person(name);
        people.add(fresh);
        return fresh;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        List<Person> people = new ArrayList<>();
        for (int i = 0; i < n; i++) find(people, in.next()).owes += in.nextInt();

        for (Person p : people) {
            if (p.owes != 0) System.out.println(p.name + " " + p.owes);
        }
    }
}
`,
}
export default solutions
