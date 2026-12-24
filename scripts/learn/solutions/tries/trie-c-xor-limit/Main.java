import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    public static void main(String[] args) throws IOException {
        final int B = 30;
        int n = nextInt(), q = nextInt(), size = 1;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = nextInt();
        Arrays.sort(a);
        int[][] qs = new int[q][3];                 // m, x, position
        for (int i = 0; i < q; i++) { qs[i][1] = nextInt(); qs[i][0] = nextInt(); qs[i][2] = i; }
        Arrays.sort(qs, (u, v) -> Integer.compare(u[0], v[0]));
        int[][] nxt = new int[30 * n + 2][2];
        int[] ans = new int[q];
        Arrays.fill(ans, -1);
        int k = 0;
        for (int[] qq : qs) {
            int m = qq[0], x = qq[1];
            for (; k < n && a[k] <= m; k++) {       // these entries are now allowed
                int cur = 0;
                for (int b = B - 1; b >= 0; b--) {
                    int bit = a[k] >> b & 1;
                    if (nxt[cur][bit] == 0) nxt[cur][bit] = size++;
                    cur = nxt[cur][bit];
                }
            }
            if (k == 0) continue;                   // nothing is at most m
            int cur = 0, r = 0;
            for (int b = B - 1; b >= 0; b--) {
                int want = 1 - (x >> b & 1);
                if (nxt[cur][want] != 0) { cur = nxt[cur][want]; r |= 1 << b; }
                else cur = nxt[cur][1 - want];
            }
            ans[qq[2]] = r;
        }
        StringBuilder out = new StringBuilder();
        for (int v : ans) out.append(v).append('\n');
        System.out.print(out);
    }
}
