import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* The known mistakes of each make, one program each. Only the checker reads this file. */
const slips: PackSlips = {
  doubling: {
    'one-more': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int goal = new Scanner(System.in).nextInt();

        int money = 1;
        int days = 0;
        while (money <= goal) {
            money *= 2;
            days++;
        }
        System.out.println(days);
    }
}
`,
    'prints-money': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int goal = new Scanner(System.in).nextInt();

        int money = 1;
        int days = 0;
        while (money < goal) {
            money *= 2;
            days++;
        }
        System.out.println(money);
    }
}
`,
    'no-update': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int goal = new Scanner(System.in).nextInt();

        int money = 1;
        int days = 0;
        while (money < goal) {
            days++;
        }
        System.out.println(days);
    }
}
`,
  },
  table: {
    'stops-early': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        for (int i = 1; i <= 4; i++) {
            System.out.println(n * i);
        }
    }
}
`,
    'from-zero': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        for (int i = 0; i <= 4; i++) {
            System.out.println(n * i);
        }
    }
}
`,
    'six-lines': prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();

        for (int i = 0; i <= 5; i++) {
            System.out.println(n * i);
        }
    }
}
`,
  },
  above: {
    'with-30': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> temps = new ArrayList<>();
        while (in.hasNextInt()) temps.add(in.nextInt());

        for (int t : temps) {
            if (t >= 30) {
                System.out.println(t);
            }
        }
    }
}
`,
    'first-only': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> temps = new ArrayList<>();
        while (in.hasNextInt()) temps.add(in.nextInt());

        for (int t : temps) {
            if (t > 30) {
                System.out.println(t);
                break;
            }
        }
    }
}
`,
    positions: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> temps = new ArrayList<>();
        while (in.hasNextInt()) temps.add(in.nextInt());

        for (int i = 0; i < temps.size(); i++) {
            if (temps.get(i) > 30) {
                System.out.println(i);
            }
        }
    }
}
`,
  },
  'first-negative': {
    value: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());

        int at = 0;
        for (int x : xs) {
            if (x < 0) {
                at = x;
                break;
            }
        }
        if (at != 0) {
            System.out.println(at);
        } else {
            System.out.println("none");
        }
    }
}
`,
    last: prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());

        int at = -1;
        for (int i = 0; i < xs.size(); i++) {
            if (xs.get(i) < 0) {
                at = i;
            }
        }
        if (at >= 0) {
            System.out.println(at);
        } else {
            System.out.println("none");
        }
    }
}
`,
    'from-one': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());

        int at = -1;
        for (int i = 0; i < xs.size(); i++) {
            if (xs.get(i) < 0) {
                at = i + 1;
                break;
            }
        }
        if (at >= 0) {
            System.out.println(at);
        } else {
            System.out.println("none");
        }
    }
}
`,
    'none-each': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());

        for (int i = 0; i < xs.size(); i++) {
            if (xs.get(i) < 0) {
                System.out.println(i);
                break;
            } else {
                System.out.println("none");
            }
        }
    }
}
`,
    'none-after': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());

        for (int i = 0; i < xs.size(); i++) {
            if (xs.get(i) < 0) {
                System.out.println(i);
                break;
            }
        }
        System.out.println("none");
    }
}
`,
  },
  streak: {
    'all-days': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> days = new ArrayList<>();
        while (in.hasNextInt()) days.add(in.nextInt());

        int now = 0;
        for (int d : days) {
            if (d == 1) {
                now++;
            }
        }
        System.out.println(now);
    }
}
`,
    'last-one': prog`
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        List<Integer> days = new ArrayList<>();
        while (in.hasNextInt()) days.add(in.nextInt());

        int now = 0;
        for (int d : days) {
            if (d == 1) {
                now++;
            } else {
                now = 0;
            }
        }
        System.out.println(now);
    }
}
`,
  },
}
export default slips
