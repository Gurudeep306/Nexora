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
    // a*b >= c*d exactly, with 128-bit products
    static boolean geq(long a, long b, long c, long d) {
        long h1 = Math.multiplyHigh(a, b), h2 = Math.multiplyHigh(c, d);
        if (h1 != h2) return h1 > h2;
        return Long.compareUnsigned(a * b, c * d) >= 0;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long a = nl(), b = nl(), c = nl();
        long[] M = new long[n + 1], Bl = new long[n + 1];   // line of j = 0: y = 0
        int head = 0, tail = 1;
        long S = 0, dp = 0;
        for (int i = 0; i < n; i++) {
            S += nl();
            while (head + 1 < tail && M[head + 1] * S + Bl[head + 1] >= M[head] * S + Bl[head]) head++;
            dp = M[head] * S + Bl[head] + a * S * S + b * S + c;   // the highest line at x = S
            long m = -2 * a * S, bb = dp + a * S * S - b * S;
            while (tail - head >= 2) {                // drop the last line if it is never on top
                long m1 = M[tail - 2], b1 = Bl[tail - 2], m2 = M[tail - 1], b2 = Bl[tail - 1];
                if (geq(bb - b1, m2 - m1, b2 - b1, m - m1)) tail--;
                else break;
            }
            M[tail] = m; Bl[tail] = bb; tail++;
        }
        System.out.println(dp);
    }
}
