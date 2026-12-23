import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] ev = new long[n], od = new long[n];
        int e = 0, o = 0;
        for (int i = 0; i < n; i++) {
            long x = nl();
            if (x % 2 != 0) od[o++] = x; else ev[e++] = x;
        }
        Arrays.sort(ev, 0, e);
        Arrays.sort(od, 0, o);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < e; i++) sb.append(ev[i]).append(' ');
        for (int i = o - 1; i >= 0; i--) sb.append(od[i]).append(' ');
        sb.setCharAt(sb.length() - 1, '\n');
        System.out.print(sb);
    }
}
