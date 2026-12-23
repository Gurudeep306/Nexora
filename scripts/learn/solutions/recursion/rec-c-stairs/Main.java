import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;
    static long[] memo = new long[1005];

    static long ways(int i) {
        if (i < 0) return 0;
        if (i == 0) return 1;
        if (memo[i] != -1) return memo[i];
        return memo[i] = (ways(i - 1) + ways(i - 2) + ways(i - 3)) % MOD;
    }

    public static void main(String[] args) {
        Arrays.fill(memo, -1);
        System.out.println(ways(new Scanner(System.in).nextInt()));
    }
}
