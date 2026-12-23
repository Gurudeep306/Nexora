import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'java',
  starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        for (int i = 0; i < n; i++) {
            String name = in.next();
            int kilos = in.nextInt();
        }

        System.out.println("Total: 0 kg");
        System.out.println("Parcels:");
    }
}
`,
  idioms: {
    load: 'A `record` is shorter, but its fields never change. This one will change soon, so it is a small class.',
    heaviest: 'What comes back is an arrow to the parcel in the list. Nothing is copied.',
    scans: 'Values of an `enum` are compared with `==`.',
    tomorrow: '`new ArrayList<>(parcels)` copies only the arrows. The parcels in it stay the same ones.',
    rises: 'With arrays it works the same: a second one of the same length.',
    credit: 'A `LinkedHashMap` from name to amount keeps the order too.',
  },
  tasks: {
    rises: { starter: prog`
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

        print(days);
    }
}
` },
    credit: { starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        for (int i = 0; i < n; i++) {
            String name = in.next();
            int amount = in.nextInt();
            System.out.println(name + " " + amount);
        }
    }
}
` },
  },
  questions: {
    names: { code: 'int[] a = {{=p}, {=q}};\nint[] b = a;\nint[] c = a.clone();\nb[1] = {=k};\nc[0] = 50;\nSystem.out.println(a[0] + a[1]);' },
    turn: { top: 'record Room(int w, int h) {}\n\nstatic Room turn(Room r) {\n    return new Room(r.h(), r.w());\n}', code: 'Room r = new Room({=w}, {=h});\nSystem.out.println(turn(r).w() + " " + r.w());' },
    order: { top: 'static void count(int n) {\n    if (n == 0) return;\n    count(n - 1);\n    System.out.print(n + " ");\n}', code: 'count({=n});' },
    bigger: { top: 'record Room(int w, int h) {}\n\nstatic Room bigger(Room a, Room b) {\n    if (b.w() * b.h() > a.w() * a.w()) return b;\n    return a;\n}', code: 'Room r = bigger(new Room({=aw}, {=ah}), new Room({=bw}, {=bh}));\nSystem.out.println(r.w() + " " + r.h());', line: 4, fix: '    if (b.w() * b.h() > a.w() * a.h()) return b;', why: 'For the second room it takes width times height, for the first width times width.' },
    kept: { code: 'List<Integer> kept = new ArrayList<>();\nfor (int i = 1; i <= {=n}; i++) {\n    kept.add(i);\n    if (kept.size() > {=k}) kept.remove(0);\n}\nfor (int x : kept) System.out.print(x + " ");' },
    light: { top: 'enum Light { RED, GREEN, YELLOW }\n\nstatic int seconds(Light light) {\n    return switch (light) {\n        case RED -> {=r};\n        case GREEN -> {=g};\n        default -> {=y};\n    };\n}', code: 'int total = 0;\nLight[] lights = {Light.RED, Light.YELLOW, Light.RED};\nfor (Light light : lights) total += seconds(light);\nSystem.out.println(total);' },
    untouched: { code: 'int[] a = {{=p}, 1};\nint[] b = a;\nb[0] = 99;\nSystem.out.println(a[0]);', line: 2, fix: 'int[] b = a.clone();', why: '`b = a` gives the same array a second name. A copy needs `a.clone()`.' },
    good: { top: 'record Student(String name, int mark) {}', code: 'List<Student> students = List.of(\n    new Student("Asha", 80), new Student("Ravi", 74), new Student("Meena", 91));\nfor (Student s : students) {\n    if (s.mark() > {=m}) System.out.print(s.name() + " ");\n}' },
    blocks: { top: 'static int[] make(int n) {\n    return new int[] {n, n};\n}', code: 'int[] s = make({=a});\nint[] t = make({=a});\ns[0] = {=k};\nSystem.out.println(s[0] + t[0]);' },
    again: { top: 'static class Student {\n    int mark;\n    Student(int mark) { this.mark = mark; }\n}', code: 'Student s = new Student({=m});\nStudent t = s;\nt.mark = {=k};\nSystem.out.println(s.mark);' },
  },
}
export default pack
