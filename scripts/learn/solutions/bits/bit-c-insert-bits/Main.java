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
            long n = Long.parseLong(next()), m = Long.parseLong(next());
            int i = Integer.parseInt(next()), j = Integer.parseInt(next());
            long mask = ((1L << (j - i + 1)) - 1) << i;     // ones on bits i..j
            sb.append((n & ~mask) | (m << i)).append('\n');
        }
        System.out.print(sb);
    }
}
