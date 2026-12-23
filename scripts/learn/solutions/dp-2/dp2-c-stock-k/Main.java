import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        long[] p = new long[n];
        for (int i = 0; i < n; i++) p[i] = nl();
        long[] prev = new long[n], cur = new long[n];      // best[t − 1][·], best[t][·]
        for (int t = 1; t <= k; t++) {
            long bestBuy = prev[0] - p[0];
            cur[0] = 0;
            for (int d = 1; d < n; d++) {
                cur[d] = Math.max(cur[d - 1], p[d] + bestBuy);   // rest, or sell today
                bestBuy = Math.max(bestBuy, prev[d] - p[d]);     // buy on day d for a later sale
            }
            long[] x = prev; prev = cur; cur = x;
        }
        System.out.println(prev[n - 1]);
    }
}
