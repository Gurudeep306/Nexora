import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  clock: {
    over: swap(s.clock, ['(hour + passed) % 24', 'hour + passed']),
    minus: swap(s.clock, ['(hour + passed) % 24', 'hour + passed - 24']),
  },
  sale: {
    off: swap(s.sale, ['(100 - percent)', 'percent']),
    rupees: swap(s.sale, ['price * (100 - percent) / 100', 'price - percent']),
  },
  speed: {
    hundred: swap(s.speed, ['60.0', '100.0']),
    whole: swap(s.speed, ['minutes / 60.0', 'minutes / 60']),
  },
  'night-train': {
    apart: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads h1, m1, h2 and m2.
        Scanner in = new Scanner(System.in);
        int h1 = in.nextInt();
        int m1 = in.nextInt();
        int h2 = in.nextInt();
        int m2 = in.nextInt();

        System.out.println((h2 - h1) + " " + (m2 - m1));
    }
}
`,
    'day-more': swap(s['night-train'], [' % 1440', '']),
  },
}
export default slips
