import java.io.*;
import java.util.*;

public class Main {
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st;
    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }

    static long f(long n) {              // 0 ^ 1 ^ ... ^ n, period 4
        long m = n % 4;
        if (m == 0) return n;
        if (m == 1) return 1;
        if (m == 2) return n + 1;
        return 0;
    }

    public static void main(String[] args) throws IOException {
        int t = Integer.parseInt(next());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            long l = Long.parseLong(next()), r = Long.parseLong(next());
            sb.append(f(r) ^ f(l - 1)).append('\n');   // the part below l cancels
        }
        System.out.print(sb);
    }
}
