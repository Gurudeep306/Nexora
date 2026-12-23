import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;
    static String s;
    static long[] memo;

    static long ways(int i) {
        int n = s.length();
        if (i == n) return 1;                         // read everything: one decoding
        if (s.charAt(i) == '0') return 0;             // no code starts with 0
        if (memo[i] != -1) return memo[i];
        long w = ways(i + 1);                         // one digit
        if (i + 1 < n && (s.charAt(i) - '0') * 10 + (s.charAt(i + 1) - '0') <= 26) w += ways(i + 2);   // two digits
        return memo[i] = w % MOD;
    }

    public static void main(String[] args) {
        s = new Scanner(System.in).next();
        memo = new long[s.length()];
        Arrays.fill(memo, -1);
        System.out.println(ways(0));
    }
}
