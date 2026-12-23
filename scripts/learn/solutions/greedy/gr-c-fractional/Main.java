import java.io.*;
import java.util.*;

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

    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long W = nl();
        long[][] it = new long[n][];                    // (weight, value)
        for (int i = 0; i < n; i++) it[i] = new long[]{nl(), nl()};
        Arrays.sort(it, (a, b) -> Long.compare(b[1] * a[0], a[1] * b[0]));   // higher value per kilo first
        long S = 0, p = 0, q = 1;
        for (long[] x : it) {
            if (x[0] <= W) { S += x[1]; W -= x[0]; continue; }   // take it whole
            if (W > 0) { p = x[1] * W; q = x[0]; }               // cut the last item to fit
            break;
        }
        long num = S * q + p, g = gcd(num, q);
        num /= g; q /= g;
        System.out.println(q == 1 ? String.valueOf(num) : num + "/" + q);
    }
}
