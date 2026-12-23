import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/java'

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
    rush: prog`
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
`,
    enough: swap(s['exact-change'], ['        if (price == 0) {\n            return true;\n        }\n        if (i == notes.size() || price < 0) {', '        if (price <= 0) {\n            return true;\n        }\n        if (i == notes.size()) {']),
  },
}
export default slips
