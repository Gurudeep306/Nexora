import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length();
        long prev2 = 1, prev1 = s.charAt(0) != '0' ? 1 : 0;   // ways[0], ways[1]
        for (int i = 2; i <= n; i++) {
            long cur = 0;
            if (s.charAt(i - 1) != '0') cur += prev1;         // last letter: one digit
            int two = (s.charAt(i - 2) - '0') * 10 + (s.charAt(i - 1) - '0');
            if (two >= 10 && two <= 26) cur += prev2;         // last letter: two digits
            prev2 = prev1; prev1 = cur % MOD;
        }
        System.out.println(prev1);
    }
}
