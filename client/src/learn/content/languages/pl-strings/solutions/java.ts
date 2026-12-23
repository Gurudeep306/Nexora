import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, read, readTwo, SCAN } from '../in/java'

const solutions: PackSolutions = {
  'every-start': main(
    readTwo +
      prog`
        int at = text.indexOf(w);
        if (at == -1) {
            System.out.println("none");
        }
        while (at != -1) {
            System.out.println(at);
            at = text.indexOf(w, at + 1);
        }
`,
    SCAN,
  ),
  'after-at': main(
    read +
      prog`
        int at = s.indexOf("@");
        if (at == -1) {
            System.out.println("none");
        } else {
            System.out.println(s.substring(at + 1));
        }
`,
    SCAN,
  ),
  'sum-fields': main(
    read +
      prog`
        int total = 0;
        for (String field : s.split(",")) {
            if (!field.isEmpty()) {
                total += Integer.parseInt(field);
            }
        }
        System.out.println(total);
`,
    SCAN,
  ),
  squeeze: main(
    read +
      prog`
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            if (i == 0 || s.charAt(i) != s.charAt(i - 1)) {
                sb.append(s.charAt(i));
            }
        }
        System.out.println(sb);
`,
    SCAN,
  ),
  double: main(
    read +
      prog`
        try {
            System.out.println(Integer.parseInt(s) * 2);
        } catch (NumberFormatException e) {
            System.out.println("bad");
        }
`,
    SCAN,
  ),
}
export default solutions
