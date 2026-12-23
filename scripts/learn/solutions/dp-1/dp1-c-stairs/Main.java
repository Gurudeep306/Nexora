import java.util.*;

public class Main {
    public static void main(String[] args) {
        final long MOD = 1_000_000_007L;
        int n = new Scanner(System.in).nextInt();
        long prev2 = 1, prev1 = 1;               // ways[0], ways[1]
        for (int i = 2; i <= n; i++) {
            long cur = (prev1 + prev2) % MOD;    // last move was 1 or 2 steps
            prev2 = prev1; prev1 = cur;
        }
        System.out.println(prev1);
    }
}
