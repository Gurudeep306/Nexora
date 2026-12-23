import java.io.*;
import java.util.*;

public class Main {
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
    static StringTokenizer st;
    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }
    static int nextInt() throws IOException { return Integer.parseInt(next()); }
    static long nextLong() throws IOException { return Long.parseLong(next()); }

    public static void main(String[] args) throws IOException {
        long n = nextLong();
        long c = 0;
        for (long d = 1; d * d <= n; d++) {
            if (n % d == 0) c += (d * d == n) ? 1 : 2;   // d and n/d, once if equal
        }
        System.out.println(c);
    }
}
