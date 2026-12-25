import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  lock: prog`
import java.util.Scanner;

public class Main {
    // ---- the module ----
    static class Lock {
        private static final int CODE = 4711;
        private static int tries = 0; // wrong ones in a row

        static String attempt(int number) {
            if (tries == 3) {
                return "locked";
            }
            if (number == CODE) {
                tries = 0;
                return "open";
            }
            tries++;
            return "wrong";
        }
    }

    // ---- main ----
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) {
            System.out.println(Lock.attempt(in.nextInt()));
        }
    }
}
`,
  clash: prog`
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Scanner;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        Map<String, String> owner = new LinkedHashMap<>(); // name -> the module that had it first
        Set<String> clash = new HashSet<>();

        // This part reads one word after the other, and cuts it at the dot.
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            String[] parts = in.next().split("\\.");
            String module = parts[0];
            String name = parts[1];
            if (!owner.containsKey(name)) {
                owner.put(name, module);
            } else if (!owner.get(name).equals(module)) {
                clash.add(name);
            }
        }

        for (String name : owner.keySet()) {
            if (clash.contains(name)) System.out.println(name);
        }
        if (clash.isEmpty()) System.out.println("no clash");
    }
}
`,
  newer: prog`
import java.util.Scanner;

public class Main {
    // below 0 if a is older, above 0 if a is newer, 0 if they are the same
    static int compare(String a, String b) {
        String[] x = a.split("\\.");
        String[] y = b.split("\\.");
        for (int i = 0; i < 3; i++) {
            int difference = Integer.parseInt(x[i]) - Integer.parseInt(y[i]);
            if (difference != 0) {
                return difference;
            }
        }
        return 0;
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String a = in.next();
        String b = in.next();
        int result = compare(a, b);
        System.out.println(result == 0 ? "same" : result > 0 ? a : b);
    }
}
`,
  'load-order': prog`
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Scanner;
import java.util.Set;

public class Main {
    static Map<String, List<String>> needs = new HashMap<>();
    static Set<String> loaded = new HashSet<>();

    static void load(String name) {
        if (loaded.contains(name)) {
            return;
        }
        for (String other : needs.getOrDefault(name, List.of())) {
            load(other);
        }
        System.out.println(name);
        loaded.add(name);
    }

    public static void main(String[] args) {
        // This part reads the lines.
        Scanner in = new Scanner(System.in);
        String first = null;
        while (in.hasNextLine()) {
            List<String> words = new ArrayList<>(List.of(in.nextLine().split(" ")));
            String name = words.remove(0);
            if (first == null) first = name;
            needs.put(name, words);
        }
        load(first);
    }
}
`,
}
export default solutions
