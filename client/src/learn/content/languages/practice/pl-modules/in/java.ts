import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    lock: {
      starter: prog`
import java.util.Scanner;

public class Main {
    // ---- the module ----
    static class Lock {
        private static final int CODE = 4711;
        private static int tries = 0; // wrong ones in a row

        static String attempt(int number) {
            tries++;
            return number == CODE ? "open" : "wrong"; // your code here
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
      idiom: 'For two locks you need two counts. Then leave out `static` and make a `new Lock()` for each.',
    },
    clash: {
      starter: prog`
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
            // your code here
            owner.put(name, module);
        }

        for (String name : owner.keySet()) {
            if (clash.contains(name)) System.out.println(name);
        }
        if (clash.isEmpty()) System.out.println("no clash");
    }
}
`,
      idiom: 'A `LinkedHashMap` remembers the order in which the names came. A `HashMap` does not.',
    },
    newer: {
      starter: prog`
import java.util.Scanner;

public class Main {
    // below 0 if a is older, above 0 if a is newer, 0 if they are the same
    static int compare(String a, String b) {
        return a.charAt(0) - b.charAt(0); // your code here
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
      idiom: '`split` takes a pattern, and there a dot means any letter. So the dot is written `"\\\\."`.',
    },
    'load-order': {
      starter: prog`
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
        System.out.println(name + " needs " + needs.getOrDefault(name, List.of())); // your code here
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
      idiom: '`loaded.add(name)` hands back `false` if the name was in there already. So asking and adding can be one step.',
    },
  },
}
export default pack
