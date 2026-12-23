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
        int n = Integer.parseInt(next());
        int[] p = new int[n + 1];
        for (int i = 1; i <= n; i++) p[i] = p[i - 1] ^ Integer.parseInt(next());   // prefix XOR
        int q = Integer.parseInt(next());
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            int l = Integer.parseInt(next()), r = Integer.parseInt(next());
            sb.append(p[r] ^ p[l - 1]).append('\n');
        }
        System.out.print(sb);
    }
}
