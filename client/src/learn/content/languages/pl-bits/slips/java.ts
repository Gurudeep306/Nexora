import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/java'

const slips: PackSlips = {
  lamps: {
    decimal: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads today.
        Scanner in = new Scanner(System.in);
        int today = in.nextInt();

        int code = 100101;
        System.out.println(today + code);
    }
}
`,
    reversed: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads today.
        Scanner in = new Scanner(System.in);
        int today = in.nextInt();

        int code = 0b101001;
        System.out.println(code + today);
    }
}
`,
    alone: swap(solutions.lamps, ['code + today', 'code']),
  },
  changed: {
    or: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads before and after.
        Scanner in = new Scanner(System.in);
        int before = in.nextInt();
        int after = in.nextInt();

        System.out.println(before | after);
    }
}
`,
    minus: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads before and after.
        Scanner in = new Scanner(System.in);
        int before = in.nextInt();
        int after = in.nextInt();

        System.out.println(before - after);
    }
}
`,
  },
  power: {
    two: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        System.out.println(2 << n);
    }
}
`,
    turned: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads n.
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();

        System.out.println(n << 1);
    }
}
`,
  },
  'switch-off': {
    ask: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads lights.
        Scanner in = new Scanner(System.in);
        int lights = in.nextInt();

        System.out.println(lights & 8);
    }
}
`,
    minus: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads lights.
        Scanner in = new Scanner(System.in);
        int lights = in.nextInt();

        System.out.println(lights - 8);
    }
}
`,
    on: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads lights.
        Scanner in = new Scanner(System.in);
        int lights = in.nextInt();

        System.out.println(lights | 8);
    }
}
`,
    turn: swap(solutions['switch-off'], ['& ~8', '^ 8']),
  },
  pack: {
    mirrored: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads r, g and b.
        Scanner in = new Scanner(System.in);
        int r = in.nextInt();
        int g = in.nextInt();
        int b = in.nextInt();

        System.out.println((b << 16) | (g << 8) | r);
    }
}
`,
    narrow: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads r, g and b.
        Scanner in = new Scanner(System.in);
        int r = in.nextInt();
        int g = in.nextInt();
        int b = in.nextInt();

        System.out.println((r << 8) | (g << 4) | b);
    }
}
`,
  },
}
export default slips
