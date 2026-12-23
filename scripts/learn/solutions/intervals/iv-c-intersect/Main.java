import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] as = new int[n], ae = new int[n];
        for (int i = 0; i < n; i++) { as[i] = ni(); ae[i] = ni(); }
        int m = ni();
        int[] bs = new int[m], be = new int[m];
        for (int i = 0; i < m; i++) { bs[i] = ni(); be[i] = ni(); }
        StringBuilder body = new StringBuilder();
        int k = 0, i = 0, j = 0;
        while (i < n && j < m) {
            int lo = Math.max(as[i], bs[j]), hi = Math.min(ae[i], be[j]);
            if (lo <= hi) { body.append(lo).append(' ').append(hi).append('\n'); k++; }
            if (ae[i] < be[j]) i++; else j++;
        }
        System.out.print(k + "\n" + body);
    }
}
