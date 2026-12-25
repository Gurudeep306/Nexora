import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  inside: {
    ever: swap(s.inside, ['            if (inside.contains(name)) {\n                inside.remove(name);\n            } else {\n                inside.add(name);\n            }', '            inside.add(name);']),
    'gone-for-good': swap(s.inside, ['        Set<String> inside = new HashSet<>();', '        Set<String> inside = new HashSet<>();\n        Set<String> gone = new HashSet<>();'], ['                inside.remove(name);\n            } else {', '                    inside.remove(name);\n                    gone.add(name);\n                } else if (!gone.contains(name)) {']),
  },
  socks: {
    half: swap(s.socks, ['        Map<String, Integer> count = new HashMap<>();\n        for (String sock : socks) {\n            count.merge(sock, 1, Integer::sum);\n        }\n        int pairs = 0;\n        for (int n : count.values()) {\n            pairs += n / 2;\n        }', '        int pairs = socks.size() / 2;']),
    colours: swap(s.socks, ['pairs += n / 2;', 'if (n >= 2) pairs++;']),
  },
  letters: {
    'last-one': swap(s.letters, ['            if (!groups.containsKey(letter)) {\n                groups.put(letter, new ArrayList<>());\n            }', '            groups.put(letter, new ArrayList<>());']),
    'as-they-came': swap(s.letters, ['import java.util.ArrayList;', 'import java.util.ArrayList;\nimport java.util.LinkedHashMap;'], ['TreeMap<>();', 'LinkedHashMap<>();']),
  },
  tickets: {
    'top-ticket': swap(s.tickets, ['        String city = "";\n        for (String from : next.keySet()) {\n            if (!next.containsValue(from)) {\n                city = from;\n            }\n        }', '        String city = next.keySet().iterator().next();']),
    'one-short': swap(s.tickets, ['        System.out.println(city);\n        while (next.containsKey(city)) {\n            city = next.get(city);\n            System.out.println(city);', '        while (next.containsKey(city)) {\n            System.out.println(city);\n            city = next.get(city);']),
    pile: swap(s.tickets, ['        String city = "";\n        for (String from : next.keySet()) {\n            if (!next.containsValue(from)) {\n                city = from;\n            }\n        }\n        System.out.println(city);\n        while (next.containsKey(city)) {\n            city = next.get(city);\n            System.out.println(city);', '        for (String from : next.keySet()) {\n            System.out.println(from);\n            if (!next.containsKey(next.get(from))) System.out.println(next.get(from));']),
  },
}
export default slips
