import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the wrong programs each task has a reply for, in Java. Only the checker reads them. */
const slips: PackSlips = {
  result: {
    edge: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        if (marks > 40) {
            System.out.println("pass");
        } else {
            System.out.println("needs " + (40 - marks) + " more");
        }
    }
}
`,
    minus: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        if (marks >= 40) {
            System.out.println("pass");
        } else {
            System.out.println("needs " + (marks - 40) + " more");
        }
    }
}
`,
    both: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();
        if (marks >= 40) {
            System.out.println("pass");
        }
        System.out.println("needs " + (40 - marks) + " more");
    }
}
`,
  },
  fare: {
    order: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int age = new Scanner(System.in).nextInt();
        if (age < 60) {
            System.out.println("20");
        } else if (age < 18) {
            System.out.println("10");
        } else if (age < 5) {
            System.out.println("0");
        } else {
            System.out.println("10");
        }
    }
}
`,
    apart: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int age = new Scanner(System.in).nextInt();
        if (age < 5) {
            System.out.println("0");
        }
        if (age < 18) {
            System.out.println("10");
        }
        if (age < 60) {
            System.out.println("20");
        } else {
            System.out.println("10");
        }
    }
}
`,
  },
  days: {
    six: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int day = new Scanner(System.in).nextInt();
        switch (day) {
            case 1, 2, 3, 4, 5, 6 -> System.out.println("weekday");
            case 7 -> System.out.println("weekend");
            default -> System.out.println("no such day");
        }
    }
}
`,
    below: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int day = new Scanner(System.in).nextInt();
        if (day < 6) {
            System.out.println("weekday");
        } else if (day < 8) {
            System.out.println("weekend");
        } else {
            System.out.println("no such day");
        }
    }
}
`,
  },
  bigger: {
    smaller: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int bigger = a < b ? a : b;
        System.out.println(bigger);
    }
}
`,
    zero: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        int bigger = a > 0 ? a : b;
        System.out.println(bigger);
    }
}
`,
    tie: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int a = in.nextInt();
        int b = in.nextInt();
        if (a > b) System.out.println(a);
        if (b > a) System.out.println(b);
    }
}
`,
  },
  door: {
    age: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int ticket = in.nextInt();
        int age = in.nextInt();
        if (age < 18) {
            System.out.println("too young");
        } else if (ticket == 1) {
            System.out.println("come in");
        } else {
            System.out.println("buy a ticket");
        }
    }
}
`,
    edge: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int ticket = in.nextInt();
        int age = in.nextInt();
        if (ticket == 1) {
            if (age > 18) {
                System.out.println("come in");
            } else {
                System.out.println("too young");
            }
        } else {
            System.out.println("buy a ticket");
        }
    }
}
`,
  },
}
export default slips
