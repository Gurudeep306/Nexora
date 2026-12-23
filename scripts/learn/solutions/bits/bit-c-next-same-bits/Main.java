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
            long x = Long.parseLong(next());
            long c = x & -x;                   // lowest 1 bit
            long r = x + c;                    // carry through the lowest block of ones
            sb.append((((r ^ x) >> 2) / c) | r).append('\n');
        }
        System.out.print(sb);
    }
}
