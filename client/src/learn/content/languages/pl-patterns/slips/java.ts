import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Patterns: the wrong programs each task has a reply for, in Java. Only the checker reads them. */
const slips: PackSlips = {
  rect: {
    swapped: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int cols = in.nextInt();
        for (int r = 1; r <= cols; r++) {
            for (int c = 1; c <= rows; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
    each: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int cols = in.nextInt();
        for (int r = 1; r <= rows; r++) {
            for (int c = 1; c <= cols; c++) {
                System.out.print("*");
                System.out.println();
            }
        }
    }
}
`,
    short: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int cols = in.nextInt();
        for (int r = 1; r < rows; r++) {
            for (int c = 1; c < cols; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
  },
  down: {
    less: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n - r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
    square: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
  },
  pyramid: {
    even: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n - r; c++) {
                System.out.print(" ");
            }
            for (int c = 1; c <= 2 * r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
    slope: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= r; c++) {
                System.out.print(" ");
            }
            for (int c = 1; c <= 2 * r - 1; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
    narrow: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n - r; c++) {
                System.out.print(" ");
            }
            for (int c = 1; c <= r; c++) {
                System.out.print("*");
            }
            System.out.println();
        }
    }
}
`,
  },
  table: {
    plus: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                System.out.printf("%4d", r + c);
            }
            System.out.println();
        }
    }
}
`,
    width: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                System.out.print((r * c) + " ");
            }
            System.out.println();
        }
    }
}
`,
    row: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                System.out.printf("%4d", r);
            }
            System.out.println();
        }
    }
}
`,
  },
  frame: {
    corners: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                if ((r == 1 || r == n) && (c == 1 || c == n)) {
                    System.out.print("*");
                } else {
                    System.out.print(" ");
                }
            }
            System.out.println();
        }
    }
}
`,
    hole: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        for (int r = 1; r <= n; r++) {
            for (int c = 1; c <= n; c++) {
                if (r == 1 || r == n || c == 1 || c == n) {
                    System.out.print("*");
                }
            }
            System.out.println();
        }
    }
}
`,
  },
}
export default slips
