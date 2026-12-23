import java.util.*;

public class Main {
    public static void main(String[] args) {
        final long MOD = 1_000_000_007L;
        int n = new Scanner(System.in).nextInt();
        long[] ways = new long[n + 1];
        ways[0] = 1;
        for (int i = 1; i <= n; i++)
            for (int f = 1; f <= 6 && f <= i; f++)      // the last throw showed f
                ways[i] = (ways[i] + ways[i - f]) % MOD;
        System.out.println(ways[n]);
    }
}
