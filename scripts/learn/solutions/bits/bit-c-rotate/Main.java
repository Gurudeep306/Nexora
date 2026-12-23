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
            int x = (int) Long.parseLong(next());
            int k = (int) (Long.parseLong(next()) % 32);
            int r = (x << k) | (x >>> (32 - k));      // Java masks shift counts, so k = 0 still works
            sb.append(r & 0xFFFFFFFFL).append('\n');
        }
        System.out.print(sb);
    }
}
