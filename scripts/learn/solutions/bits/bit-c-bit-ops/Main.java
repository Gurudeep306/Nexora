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
        long x = Long.parseLong(next());
        int q = Integer.parseInt(next());
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = next();
            int i = Integer.parseInt(next());
            long m = 1L << i;                       // only bit i
            switch (op) {
                case "set": x |= m; break;
                case "clear": x &= ~m; break;
                case "toggle": x ^= m; break;
                default: sb.append(x >> i & 1).append('\n'); continue;
            }
            sb.append(x).append('\n');
        }
        System.out.print(sb);
    }
}
