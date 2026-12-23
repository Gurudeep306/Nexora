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
            String s = next();
            long v = 0;
            for (int i = 0; i < s.length(); i++) v = v << 1 | (s.charAt(i) - '0');
            sb.append(v).append('\n');
        }
        System.out.print(sb);
    }
}
