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
        long[] a = new long[n], best = new long[n + 1];
        for (int i = 0; i < n; i++) a[i] = nl();
        for (int j = 1; j <= n; j++) {
            long mx = 0;
            for (int L = 1; L <= Math.min(k, j); L++) {     // last block a[j-L .. j-1]
                mx = Math.max(mx, a[j - L]);
                best[j] = Math.max(best[j], best[j - L] + mx * L);
            }
        }
        System.out.println(best[n]);
    }
}
