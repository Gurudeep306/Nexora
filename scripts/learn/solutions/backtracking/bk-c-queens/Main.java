import java.util.*;

public class Main {
    static int n, full;

    static long go(int r, int cols, int d1, int d2) {
        if (r == n) return 1;
        long total = 0;
        int free = full & ~(cols | d1 | d2);      // squares no queen attacks
        while (free != 0) {
            int b = free & -free;                 // lowest free column
            free ^= b;
            total += go(r + 1, cols | b, ((d1 | b) << 1) & full, (d2 | b) >> 1);
        }
        return total;
    }

    public static void main(String[] args) {
        n = new Scanner(System.in).nextInt();
        full = (1 << n) - 1;
        System.out.println(go(0, 0, 0, 0));
    }
}
