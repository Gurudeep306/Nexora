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
        int n = ni(), W = ni();
        long[] dp = new long[W + 1], keys = new long[W + 1];
        int[] qs = new int[W + 1];
        for (int t = 0; t < n; t++) {
            int w = ni();
            long v = nl();
            int c = ni();
            long[] old = dp.clone();
            for (int r = 0; r < w && r <= W; r++) {   // one remainder class at a time
                int head = 0, tail = 0;               // deque of (q, old[x] - q*v), keys decreasing
                for (int q = 0, x = r; x <= W; q++, x += w) {
                    long key = old[x] - q * v;
                    while (tail > head && keys[tail - 1] <= key) tail--;
                    qs[tail] = q; keys[tail++] = key;
                    while (qs[head] < q - c) head++;  // more than c copies away
                    dp[x] = keys[head] + q * v;
                }
            }
        }
        System.out.println(dp[W]);
    }
}
