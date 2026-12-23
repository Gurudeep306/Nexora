import java.io.*;
import java.util.*;

public class Main {
    static final long MOD = 1_000_000_007L;

    static long pw(long x, long n) {
        if (n == 0) return 1;                   // base case
        long h = pw(x, n / 2);                  // ONE call, used twice
        long r = h * h % MOD;
        return (n % 2 == 1) ? r * x % MOD : r;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(in.readLine().trim());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(in.readLine());
            long x = Long.parseLong(st.nextToken()), n = Long.parseLong(st.nextToken());
            sb.append(pw(x % MOD, n)).append('\n');
        }
        System.out.print(sb);
    }
}
