import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  bigger: prog`
import java.util.Scanner;

public class Main {
    record Rect(int width, int height) {}

    static Rect bigger(Rect a, Rect b) {
        if (b.width() * b.height() > a.width() * a.height()) return b;
        return a;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Rect a = new Rect(in.nextInt(), in.nextInt());
        Rect b = new Rect(in.nextInt(), in.nextInt());
        Rect r = bigger(a, b);
        System.out.println(r.width() + " " + r.height());
    }
}
`,
  raised: prog`
import java.util.Scanner;

public class Main {
    static class Student {
        String name;
        int mark;
        Student(String name, int mark) { this.name = name; this.mark = mark; }
    }

    static Student raised(Student s) {
        return new Student(s.name, Math.min(s.mark + 5, 100));
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Student s = new Student(in.next(), in.nextInt());
        Student t = raised(s);
        System.out.println(s.name + " " + s.mark);
        System.out.println(t.name + " " + t.mark);
    }
}
`,
  top: prog`
import java.util.Scanner;

public class Main {
    record Student(String name, int mark) {}

    static Student top(Student[] students) {
        Student best = students[0];
        for (Student s : students) {
            if (s.mark() > best.mark()) best = s;
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Student[] students = new Student[in.nextInt()];
        for (int i = 0; i < students.length; i++)
            students[i] = new Student(in.next(), in.nextInt());
        Student best = top(students);
        System.out.println(best.name() + " " + best.mark());
    }
}
`,
  seconds: prog`
import java.util.Scanner;

public class Main {
    enum Light { RED, GREEN, YELLOW }

    static int seconds(Light light) {
        return switch (light) {
            case RED -> 30;
            case GREEN -> 25;
            case YELLOW -> 5;
        };
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        Light[] lights = Light.values();
        int total = 0;
        for (int i = 0; i < n; i++) total += seconds(lights[i % 3]);
        System.out.println(total);
    }
}
`,
}
export default solutions
