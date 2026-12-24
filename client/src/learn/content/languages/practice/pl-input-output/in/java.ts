import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    'price-tag': {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String item = in.nextLine();

        // your code here
    }
}
`,
      idiom: '`nextLine` first and `nextInt` after it is the easy order. The other way round, a line end is left behind.',
    },
    date: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // your code here
    }
}
`,
      idiom: '`System.out.printf("%02d/%02d/%d%n", day, month, year)` gives `05/08/2026`.',
    },
    plates: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // your code here
    }
}
`,
      idiom: '`%n` in a pattern is the line end. `printf` does not add one by itself.',
    },
    tickets: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // your code here
    }
}
`,
      idiom: 'The extra `in.nextLine();` takes the line end that `nextInt` leaves behind.',
    },
  },
}
export default pack
