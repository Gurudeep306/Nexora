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
            int x = Integer.parseInt(next());
            String b = Integer.toBinaryString(x);              // two's complement bits, no leading zeros
            sb.append("0".repeat(32 - b.length())).append(b).append('\n');
        }
        System.out.print(sb);
    }
}
