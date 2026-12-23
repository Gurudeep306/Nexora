import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] as = new long[n], ae = new long[n];
        for (int i = 0; i < n; i++) { as[i] = nl(); ae[i] = nl(); }
        int m = ni();
        long[] bs = new long[m], be = new long[m];
        for (int i = 0; i < m; i++) { bs[i] = nl(); be[i] = nl(); }
        long d = nl();
        int i = 0, j = 0;
        while (i < n && j < m) {
            long lo = Math.max(as[i], bs[j]), hi = Math.min(ae[i], be[j]);
            if (hi - lo >= d) { System.out.println(lo + " " + (lo + d)); return; }
            if (ae[i] < be[j]) i++; else j++;
        }
        System.out.println(-1);
    }
}
