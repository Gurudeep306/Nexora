import java.util.*;

public class Main {
    static int n, full;
    static int[] bad;

    static long go(int r, int cols, int d1, int d2) {
        if (r == n) return 1;
        long total = 0;
        int free = full & ~(cols | d1 | d2 | bad[r]);   // safe and not broken
        while (free != 0) {
            int b = free & -free;
            free ^= b;
            total += go(r + 1, cols | b, ((d1 | b) << 1) & full, (d2 | b) >> 1);
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        full = (1 << n) - 1;
        bad = new int[n];
        for (int r = 0; r < n; r++) {
            String row = sc.next();
            for (int c = 0; c < n; c++) if (row.charAt(c) == '#') bad[r] |= 1 << c;
        }
        System.out.println(go(0, 0, 0, 0));
    }
}
