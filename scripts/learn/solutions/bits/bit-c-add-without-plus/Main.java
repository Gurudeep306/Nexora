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
            int a = Integer.parseInt(next()), b = Integer.parseInt(next());
            while (b != 0) {
                int carry = (a & b) << 1;   // where 1 + 1 makes a carry
                a ^= b;                     // the sum without carries
                b = carry;
            }
            sb.append(a).append('\n');
        }
        System.out.print(sb);
    }
}
