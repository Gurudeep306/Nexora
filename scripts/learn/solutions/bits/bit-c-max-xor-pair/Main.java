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
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(next());
        int[][] nxt = new int[2][30 * n + 2];   // child arrays; 0 means "no child"
        int size = 1;                            // node 0 is the root
        for (int v : a) {
            int cur = 0;
            for (int b = 29; b >= 0; b--) {
                int bit = v >> b & 1;
                if (nxt[bit][cur] == 0) nxt[bit][cur] = size++;
                cur = nxt[bit][cur];
            }
        }
        int best = 0;
        for (int v : a) {
            int cur = 0, x = 0;
            for (int b = 29; b >= 0; b--) {
                int want = (v >> b & 1) ^ 1;     // the opposite bit makes this XOR bit 1
                if (nxt[want][cur] != 0) { x |= 1 << b; cur = nxt[want][cur]; }
                else cur = nxt[want ^ 1][cur];
            }
            best = Math.max(best, x);
        }
        System.out.println(best);
    }
}
