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
            if (n == 0) { sb.append("1\n"); continue; }
            int k = 64 - Long.numberOfLeadingZeros(n);   // bit length
            long mask = (1L << k) - 1;                    // k ones
            sb.append(n ^ mask).append('\n');
        }
        System.out.print(sb);
    }
}
