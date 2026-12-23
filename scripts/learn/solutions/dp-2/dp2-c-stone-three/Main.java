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
        long[] v = new long[n];
        for (int i = 0; i < n; i++) v[i] = nl();
        long[] best = new long[n + 1];                     // best[n] = 0: nothing left
        for (int i = n - 1; i >= 0; i--) {
            long take = 0, b = Long.MIN_VALUE;
            for (int k = 1; k <= 3 && i + k <= n; k++) {
                take += v[i + k - 1];
                b = Math.max(b, take - best[i + k]);       // the opponent moves next
            }
            best[i] = b;
        }
        System.out.println(best[0] > 0 ? "First" : best[0] < 0 ? "Second" : "Tie");
    }
}
