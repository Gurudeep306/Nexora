import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        final long MOD = 1_000_000_007L;
        long[] ways = new long[n + 1];
        ways[0] = 1;
        long window = 1;                                           // ways[i-k .. i-1]
        for (int i = 1; i <= n; i++) {
            ways[i] = window;
            window = (window + ways[i]) % MOD;
            if (i - k >= 0) window = (window - ways[i - k] + MOD) % MOD;   // slide: drop the oldest
        }
        System.out.println(ways[n]);
    }
}
