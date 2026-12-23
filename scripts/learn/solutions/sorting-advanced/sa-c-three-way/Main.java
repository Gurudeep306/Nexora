import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        long v = a[0], t;
        int lt = 0, i = 0, gt = n - 1;
        while (i <= gt) {
            if (a[i] < v) { t = a[lt]; a[lt] = a[i]; a[i] = t; lt++; i++; }
            else if (a[i] > v) { t = a[gt]; a[gt] = a[i]; a[i] = t; gt--; }
            else i++;
        }
        StringBuilder sb = new StringBuilder().append(lt).append(' ').append(gt).append('\n');
        for (int k = 0; k < n; k++) { if (k > 0) sb.append(' '); sb.append(a[k]); }
        System.out.println(sb);
    }
}
