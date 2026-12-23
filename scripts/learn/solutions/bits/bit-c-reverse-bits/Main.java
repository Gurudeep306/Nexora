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
            long x = Long.parseLong(next()), ans = 0;
            for (int i = 0; i < 32; i++) {
                ans = (ans << 1) | (x & 1);    // take x's lowest bit, push it onto ans
                x >>= 1;
            }
            sb.append(ans).append('\n');
        }
        System.out.print(sb);
    }
}
