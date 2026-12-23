import java.util.*;

public class Main {
    public static void main(String[] args) {
        final long MOD = 1_000_000_007L;
        int n = new Scanner(System.in).nextInt();
        long[] f = new long[Math.max(n + 1, 3)];
        f[0] = 1; f[1] = 1; f[2] = 2;
        for (int i = 3; i <= n; i++) f[i] = (2 * f[i - 1] + f[i - 3]) % MOD;
        System.out.println(f[n]);
    }
}
