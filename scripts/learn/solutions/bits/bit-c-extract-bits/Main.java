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
            int i = Integer.parseInt(next()), j = Integer.parseInt(next());
            sb.append((n >> i) & ((1L << (j - i + 1)) - 1)).append('\n');   // slide down, keep the block
        }
        System.out.print(sb);
    }
}
