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
            long l = Long.parseLong(next()), r = Long.parseLong(next());
            int s = 0;
            while (l != r) { l >>= 1; r >>= 1; s++; }   // keep only the shared prefix
            sb.append(l << s).append('\n');
        }
        System.out.print(sb);
    }
}
