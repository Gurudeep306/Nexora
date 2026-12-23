import java.util.*;

public class Main {
    public static void main(String[] args) {
        final long MOD = 1_000_000_007L;
        int n = new Scanner(System.in).nextInt();
        long end0 = 1, end1 = 1;               // length 1: "0" and "1"
        for (int i = 2; i <= n; i++) {
            long n0 = (end0 + end1) % MOD;     // a 0 may follow anything
            long n1 = end0;                    // a 1 only after a 0
            end0 = n0; end1 = n1;
        }
        System.out.println((end0 + end1) % MOD);
    }
}
