import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/java'

/** Each note that fits is taken, in the order they come. */
const rush = prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    static boolean canPay(List<Integer> notes, int i, int price) {
        if (price == 0) {
            return true;
        }
        if (i == notes.size()) {
            return false;
        }
        if (notes.get(i) <= price) {
            return canPay(notes, i + 1, price - notes.get(i));
        }
        return canPay(notes, i + 1, price);
    }

    public static void main(String[] args) {
        // This part reads price and notes.
        Scanner in = new Scanner(System.in);
        int price = in.nextInt();
        List<Integer> notes = new ArrayList<>();
        while (in.hasNextInt()) notes.add(in.nextInt());

        boolean paid = canPay(notes, 0, price);
        System.out.println(paid ? "yes" : "no");
    }
}
`

const slips: PackSlips = {
  rounds: {
    'one-more': swap(s.rounds, ['            return 0;', '            return 1;']),
    'odd-one': swap(s.rounds, ['        return 1 + rounds((n + 1) / 2);', '        return 1 + rounds(n / 2);']),
  },
  brackets: {
    'open-only': swap(s.brackets, ['        draw(n - 1);\n        System.out.print(")");', '        draw(n - 1);']),
    'side-by-side': swap(s.brackets, ['        draw(n - 1);\n        System.out.print(")");', '        System.out.print(")");\n        draw(n - 1);']),
  },
  mirror: {
    'ends-only': swap(s.mirror, [' && same(word, left + 1, right - 1)', '']),
    turned: swap(s.mirror, ['"yes" : "no"', '"no" : "yes"']),
  },
  'exact-change': {
    rush,
    enough: swap(s['exact-change'], ['        if (price == 0) {\n            return true;\n        }\n        if (i == notes.size() || price < 0) {', '        if (price <= 0) {\n            return true;\n        }\n        if (i == notes.size()) {']),
    'small-first': swap(rush, ['        boolean paid = canPay(notes, 0, price);', '        Collections.sort(notes);\n        boolean paid = canPay(notes, 0, price);'], ['import java.util.ArrayList;', 'import java.util.ArrayList;\nimport java.util.Collections;']),
    neighbours: swap(s['exact-change'], ['        if (price == 0) {\n            return true;\n        }\n        if (i == notes.size() || price < 0) {\n            return false;\n        }\n        return canPay(notes, i + 1, price - notes.get(i)) || canPay(notes, i + 1, price);', '        for (int from = i; from < notes.size(); from++) {\n            int sum = 0;\n            for (int k = from; k < notes.size(); k++) {\n                sum += notes.get(k);\n                if (sum == price) {\n                    return true;\n                }\n            }\n        }\n        return false;']),
  },
}
export default slips
