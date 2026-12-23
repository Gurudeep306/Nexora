import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        if (n < 2) { System.out.println("NO"); return; }
        long sum = 1;                                    // 1 divides every n > 1
        for (long d = 2; d * d <= n; d++)
            if (n % d == 0) { sum += d; if (d != n / d) sum += n / d; }   // the pair d, n/d
        System.out.println(sum == n ? "YES" : "NO");
    }
}
