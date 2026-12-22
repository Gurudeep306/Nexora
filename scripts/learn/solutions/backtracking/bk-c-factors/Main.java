import java.util.*;

public class Main {
    static long go(long m, long start) {
        long total = 0;
        for (long f = start; f * f <= m; f++) {
            if (m % f != 0) continue;
            total += 1 + go(m / f, f);    // f · (m/f), or f · (split m/f further)
        }
        return total;
    }

    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        System.out.println(go(n, 2));
    }
}
