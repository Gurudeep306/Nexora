import java.util.*;

public class Main {
    public static void main(String[] args) {
        final long MOD = 1_000_000_007L;
        long n = new Scanner(System.in).nextLong();
        long a = 1, b = 1;             // C(i), C(i + 1)
        for (long i = 0; i < n; i++) {
            long c = (1 + a + b) % MOD;    // the call itself + both subtrees
            a = b; b = c;
        }
        System.out.println(a);
    }
}
