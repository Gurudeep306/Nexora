import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    inside: {
      starter: prog`
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Scanner;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        // This part reads the names.
        Scanner in = new Scanner(System.in);
        List<String> names = new ArrayList<>();
        while (in.hasNext()) names.add(in.next());

        Set<String> inside = new HashSet<>();
        // your code here
        System.out.println(inside.size());
    }
}
`,
      idiom: '`remove` says whether the name was there: `if (!inside.remove(name)) inside.add(name);`.',
    },
    socks: {
      starter: prog`
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the socks.
        Scanner in = new Scanner(System.in);
        List<String> socks = new ArrayList<>();
        while (in.hasNext()) socks.add(in.next());

        int pairs = 0;    // your code here
        System.out.println(pairs);
    }
}
`,
      idiom: '`merge(sock, 1, Integer::sum)`: put 1 if the colour is new, otherwise add 1.',
    },
    letters: {
      starter: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Scanner;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        // This part reads the names.
        Scanner in = new Scanner(System.in);
        List<String> names = new ArrayList<>();
        while (in.hasNext()) names.add(in.next());

        System.out.println(names.get(0));    // your code here
    }
}
`,
      idiom: '`groups.computeIfAbsent(letter, k -> new ArrayList<>()).add(name)` makes the list when it is missing.',
    },
    tickets: {
      starter: prog`
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the tickets into a map: next.get(from) is to.
        Scanner in = new Scanner(System.in);
        Map<String, String> next = new LinkedHashMap<>();    // keeps the order of the tickets
        while (in.hasNext()) next.put(in.next(), in.next());

        System.out.println(next.size());    // your code here
    }
}
`,
      idiom: '`containsValue` walks through the whole map. For many tickets, `new HashSet<>(next.values())` answers in one step.',
    },
  },
}
export default pack
