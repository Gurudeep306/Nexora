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
        long[] pre = new long[n + 1];
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nl();
        long[] best = pre.clone();                          // one painter does everything
        for (int p = 2; p <= k; p++) {
            long[] nb = new long[n + 1];
            for (int j = 1; j <= n; j++) {
                long m = best[j];                           // the last painter paints nothing
                for (int i = j - 1; i >= 0; i--) {
                    long block = pre[j] - pre[i];           // last painter: boards i+1..j
                    if (block >= m) break;                  // blocks only grow from here
                    m = Math.min(m, Math.max(best[i], block));
                }
                nb[j] = m;
            }
            best = nb;
        }
        System.out.println(best[n]);
    }
}
