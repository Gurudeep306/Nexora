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
        int n = nextInt(), K = nextInt(), size = 1;
        int[][] nxt = new int[30 * n + 2][2];
        int[] cnt = new int[30 * n + 2];
        long total = 0;
        for (int i = 0; i < n; i++) {
            int x = nextInt();
            int cur = 0;                            // count earlier y with x ^ y < K
            for (int b = B - 1; b >= 0 && cur >= 0; b--) {
                int xb = x >> b & 1, kb = K >> b & 1;
                if (kb == 1) {
                    if (nxt[cur][xb] != 0) total += cnt[nxt[cur][xb]];   // XOR bit 0 < 1: all smaller
                    cur = nxt[cur][1 - xb] != 0 ? nxt[cur][1 - xb] : -1;
                } else {
                    cur = nxt[cur][xb] != 0 ? nxt[cur][xb] : -1;
                }
            }
            cur = 0;                                // then insert x
            for (int b = B - 1; b >= 0; b--) {
                int bit = x >> b & 1;
                if (nxt[cur][bit] == 0) nxt[cur][bit] = size++;
                cur = nxt[cur][bit];
                cnt[cur]++;
            }
        }
        System.out.println(total);
    }
}
