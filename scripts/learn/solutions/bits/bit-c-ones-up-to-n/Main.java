import java.io.*;
import java.util.*;

public class Main {
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st;
    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }

    public static void main(String[] args) throws IOException {
        int t = Integer.parseInt(next());
        StringBuilder sb = new StringBuilder();
        while (t-- > 0) {
            long n = Long.parseLong(next());
            long m = n + 1, total = 0;
            for (int b = 0; (1L << b) <= n; b++) {
                long half = 1L << b, cycle = half << 1;
                total += (m / cycle) * half;               // full blocks
                total += Math.max(0, m % cycle - half);    // the partial block
            }
            sb.append(total).append('\n');
        }
        System.out.print(sb);
    }
}
