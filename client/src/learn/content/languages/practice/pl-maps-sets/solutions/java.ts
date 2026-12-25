import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  inside: prog`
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
        for (String name : names) {
            if (inside.contains(name)) {
                inside.remove(name);
            } else {
                inside.add(name);
            }
        }
        System.out.println(inside.size());
    }
}
`,
  socks: prog`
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

        Map<String, Integer> count = new HashMap<>();
        for (String sock : socks) {
            count.merge(sock, 1, Integer::sum);
        }
        int pairs = 0;
        for (int n : count.values()) {
            pairs += n / 2;
        }
        System.out.println(pairs);
    }
}
`,
  letters: prog`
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

        Map<Character, List<String>> groups = new TreeMap<>();
        for (String name : names) {
            char letter = name.charAt(0);
            if (!groups.containsKey(letter)) {
                groups.put(letter, new ArrayList<>());
            }
            groups.get(letter).add(name);
        }
        for (char letter : groups.keySet()) {
            System.out.println(letter + " " + String.join(" ", groups.get(letter)));
        }
    }
}
`,
  tickets: prog`
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the tickets into a map: next.get(from) is to.
        Scanner in = new Scanner(System.in);
        Map<String, String> next = new LinkedHashMap<>();    // keeps the order of the tickets
        while (in.hasNext()) next.put(in.next(), in.next());

        String city = "";
        for (String from : next.keySet()) {
            if (!next.containsValue(from)) {
                city = from;
            }
        }
        System.out.println(city);
        while (next.containsKey(city)) {
            city = next.get(city);
            System.out.println(city);
        }
    }
}
`,
}
export default solutions
