import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  station: {
    'with-brackets': swap(s.station, ['System.out.println(s.substring(open + 1, close));', 'System.out.println(s.substring(open, close + 1));']),
    'first-close': swap(s.station, ['        int close = s.indexOf(")", open);\n        if (open == -1 || close == -1) {', '        int close = s.indexOf(")");\n        if (open == -1 || close == -1 || close < open) {']),
    'to-the-end': swap(s.station, ['1, close));', '1));']),
  },
  surname: {
    'comma-end': swap(s.surname, ['names));', 'names) + ", ");']),
    glued: swap(s.surname, ['1) + " " +', '1)+']),
    lost: swap(s.surname, ['import java.util.Scanner;', 'import java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner;'], ['        String[] names = s.split(",");\n        for (int i = 0; i < names.length; i++) {\n            int space = names[i].indexOf(" ");\n            if (space != -1) {\n                names[i] = names[i].substring(space + 1) + " " + names[i].substring(0, space);', '        List<String> names = new ArrayList<>();\n        for (String name : s.split(",")) {\n            int space = name.indexOf(" ");\n            if (space != -1) {\n                names.add(name.substring(space + 1) + " " + name.substring(0, space));']),
  },
  playlist: {
    'no-zero': swap(s.playlist, ['System.out.printf("%d:%02d%n",', 'System.out.printf("%d:%d%n",']),
    hundred: swap(s.playlist, ['        int total = 0;', '        int minutes = 0;\n        int seconds = 0;'], ['            total += Integer.parseInt(parts[0]) * 60 + Integer.parseInt(parts[1]);\n        }\n        System.out.printf("%d:%02d%n", total / 60, total % 60);', '            minutes += Integer.parseInt(parts[0]);\n            seconds += Integer.parseInt(parts[1]);\n        }\n        System.out.printf("%d:%02d%n", minutes, seconds);']),
  },
  lakhs: {
    threes: swap(s.lakhs, ['>= 3 && left % 2 == 1)', '% 3 == 0)']),
    twos: swap(s.lakhs, ['>= 3 && left % 2 == 1)', '% 2 == 0)']),
    front: swap(s.lakhs, ['(i > 0 && left', '(left']),
  },
}
export default slips
