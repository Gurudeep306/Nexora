import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] key = new long[n];
        for (int i = 0; i < n; i++) {
            long s = ni(), e = ni();
            key[i] = s << 31 | e;              // sorts by start, then end
        }
        Arrays.sort(key);
        StringBuilder sb = new StringBuilder();
        int k = 0;
        long cs = -1, ce = -1;
        StringBuilder body = new StringBuilder();
        for (int i = 0; i < n; i++) {
            long s = key[i] >> 31, e = key[i] & ((1L << 31) - 1);
            if (k > 0 && s <= ce) ce = Math.max(ce, e);
            else {
                if (k > 0) body.append(cs).append(' ').append(ce).append('\n');
                cs = s; ce = e; k++;
            }
        }
        body.append(cs).append(' ').append(ce).append('\n');
        sb.append(k).append('\n').append(body);
        System.out.print(sb);
    }
}
