import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        final long MOD = 1_000_000_007L;
        long prev2 = 1, prev1 = s.charAt(0) != '0' ? 1 : 0;      // empty prefix, first digit
        for (int i = 1; i < s.length(); i++) {
            char a = s.charAt(i - 1), b = s.charAt(i);
            long cur = 0;
            if (b != '0') cur += prev1;                                  // last digit alone
            if (a == '1' || (a == '2' && b <= '6')) cur += prev2;        // last two: 10..26
            prev2 = prev1; prev1 = cur % MOD;
        }
        System.out.println(prev1);
    }
}
