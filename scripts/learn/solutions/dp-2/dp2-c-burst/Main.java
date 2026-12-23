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
        int n = ni();
        long[] a = new long[n + 2];
        a[0] = a[n + 1] = 1;                                // walls worth 1 at both ends
        for (int i = 1; i <= n; i++) a[i] = nl();
        long[][] B = new long[n + 2][n + 2];
        for (int len = 1; len <= n; len++)
            for (int i = 1; i + len - 1 <= n; i++) {
                int j = i + len - 1;
                long best = 0;
                for (int k = i; k <= j; k++)                // k is burst last
                    best = Math.max(best, B[i][k - 1] + a[i - 1] * a[k] * a[j + 1] + B[k + 1][j]);
                B[i][j] = best;
            }
        System.out.println(B[1][n]);
    }
}
