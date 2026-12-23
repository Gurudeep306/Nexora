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
    // a*b <= c*d exactly, with 128-bit products
    static boolean leq(long a, long b, long c, long d) {
        long h1 = Math.multiplyHigh(a, b), h2 = Math.multiplyHigh(c, d);
        if (h1 != h2) return h1 < h2;
        return Long.compareUnsigned(a * b, c * d) <= 0;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long C = nl();
        long[] h = new long[n], M = new long[n], B = new long[n], dp = new long[n];
        for (int i = 0; i < n; i++) h[i] = nl();
        int[] hull = new int[n];                      // lower hull, slopes falling
        int head = 0, tail = 0;
        M[0] = -2 * h[0]; B[0] = h[0] * h[0];
        hull[tail++] = 0;
        for (int i = 1; i < n; i++) {
            long x = h[i];
            while (head + 1 < tail && M[hull[head + 1]] * x + B[hull[head + 1]] <= M[hull[head]] * x + B[hull[head]]) head++;
            int j = hull[head];
            dp[i] = x * x + C + M[j] * x + B[j];      // the lowest line at x = h[i]
            M[i] = -2 * x; B[i] = dp[i] + x * x;
            while (tail - head >= 2) {                // drop the last line if it is never lowest
                int a = hull[tail - 2], b = hull[tail - 1];
                if (leq(B[i] - B[a], M[a] - M[b], B[b] - B[a], M[a] - M[i])) tail--;
                else break;
            }
            hull[tail++] = i;
        }
        System.out.println(dp[n - 1]);
    }
}
